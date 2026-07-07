const db = require('../config/db');

// Patient Distribution — New vs Old
const getPatientDistribution = async (_req, res) => {
  try {
    const [[{ new_patients }]] = await db.query(
      `SELECT COUNT(*) as new_patients FROM patients
       WHERE MONTH(created_at) = MONTH(CURRENT_DATE())
       AND YEAR(created_at) = YEAR(CURRENT_DATE())`
    );
    const [[{ old_patients }]] = await db.query(
      `SELECT COUNT(*) as old_patients FROM patients
       WHERE created_at < DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01')`
    );
    res.json({
      success: true,
      data: [
        { name: "New Patients", value: new_patients },
        { name: "Old Patients", value: old_patients }
      ]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Gender Basis — Male, Female, Others
const getGenderBasis = async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT gender as name, COUNT(*) as value
       FROM patients
       GROUP BY gender`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Referral Status — Referred In, Direct Walk-in, Referred Out
const getReferralStatus = async (_req, res) => {
  try {
    const [[{ referred_in }]] = await db.query(
      `SELECT COUNT(*) as referred_in FROM case_sheets WHERE referred_in = TRUE`
    );
    const [[{ referred_out }]] = await db.query(
      `SELECT COUNT(*) as referred_out FROM case_sheets WHERE referred_out = TRUE`
    );
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) as total FROM case_sheets`
    );
    const direct_walkin = total - referred_in - referred_out;

    res.json({
      success: true,
      data: [
        { name: "Referred In",    value: referred_in },
        { name: "Direct Walk-in", value: direct_walkin },
        { name: "Referred Out",   value: referred_out }
      ]
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Patient Category — CGHS, IP, MLC, General etc
const getPatientCategory = async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT type_of_case as title, COUNT(*) as value
       FROM case_sheets
       GROUP BY type_of_case`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Monthly Patients — Bar graph data for current year
const getMonthlyPatients = async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT DATE_FORMAT(appointment_date, '%b') as month,
              MONTH(appointment_date) as month_num,
              COUNT(*) as patients
       FROM appointments
       WHERE YEAR(appointment_date) = YEAR(CURRENT_DATE())
       GROUP BY month_num, month
       ORDER BY month_num`
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Treatment Type — needs case sheet treatment data, returns empty for now
const getTreatmentType = async (_req, res) => {
  res.json({ success: true, data: [] });
};

module.exports = {
  getPatientDistribution,
  getGenderBasis,
  getReferralStatus,
  getPatientCategory,
  getMonthlyPatients,
  getTreatmentType
};
