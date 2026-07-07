const db = require('../config/db');

// GET doctor list for dropdown
const getDoctorList = async (_req, res) => {
  try {
    const [doctors] = await db.query(
      'SELECT id, name, emp_id FROM doctors WHERE is_active = TRUE ORDER BY name'
    );
    res.json({ success: true, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET doctor analysis stats (total cases, patients, approved, redo)
const getDoctorAnalysis = async (req, res) => {
  const { doctor_id, from_date, to_date } = req.query;

  try {
    let conditions = [];
    let params = [];

    if (doctor_id && doctor_id !== 'all') {
      conditions.push('cs.doctor_id = ?');
      params.push(doctor_id);
    }

    if (from_date) {
      conditions.push('cs.consultation_date >= ?');
      params.push(from_date);
    }

    if (to_date) {
      conditions.push('cs.consultation_date <= ?');
      params.push(to_date);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Total cases
    const [[{ total_cases }]] = await db.query(
      `SELECT COUNT(*) as total_cases FROM case_sheets cs ${whereClause}`,
      params
    );

    // Total unique patients
    const [[{ total_patients }]] = await db.query(
      `SELECT COUNT(DISTINCT cs.patient_id) as total_patients FROM case_sheets cs ${whereClause}`,
      params
    );

    // Approved cases
    const [[{ approved }]] = await db.query(
      `SELECT COUNT(*) as approved FROM case_sheets cs ${whereClause} ${whereClause ? 'AND' : 'WHERE'} cs.status = 'Approved'`,
      params
    );

    // Redo cases
    const [[{ redo }]] = await db.query(
      `SELECT COUNT(*) as redo FROM case_sheets cs ${whereClause} ${whereClause ? 'AND' : 'WHERE'} cs.status = 'Redo'`,
      params
    );

    res.json({
      success: true,
      data: {
        total_cases,
        total_patients,
        approved,
        redo
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET old vs new patients bar chart data (monthly)
const getOldVsNewChart = async (req, res) => {
  const { doctor_id, from_date, to_date } = req.query;

  try {
    let conditions = ['a.doctor_id IS NOT NULL'];
    let params = [];

    if (doctor_id && doctor_id !== 'all') {
      conditions.push('a.doctor_id = ?');
      params.push(doctor_id);
    }

    if (from_date) {
      conditions.push('a.appointment_date >= ?');
      params.push(from_date);
    }

    if (to_date) {
      conditions.push('a.appointment_date <= ?');
      params.push(to_date);
    }

    const whereClause = `WHERE ${conditions.join(' AND ')}`;

    // Count visits per patient to decide new vs old
    const [rows] = await db.query(
      `SELECT
        DATE_FORMAT(a.appointment_date, '%b') AS month,
        MONTH(a.appointment_date) AS month_num,
        YEAR(a.appointment_date) AS year,
        SUM(CASE WHEN visit_count.total_visits = 1 THEN 1 ELSE 0 END) AS new_patients,
        SUM(CASE WHEN visit_count.total_visits > 1 THEN 1 ELSE 0 END) AS old_patients
       FROM appointments a
       JOIN (
         SELECT patient_id, COUNT(*) as total_visits
         FROM appointments
         GROUP BY patient_id
       ) AS visit_count ON a.patient_id = visit_count.patient_id
       ${whereClause}
       GROUP BY year, month_num, month
       ORDER BY year, month_num`,
      params
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getDoctorList, getDoctorAnalysis, getOldVsNewChart };
