const db = require('../config/db');

const getKpiCards = async (_req, res) => {
  try {
    // Total patients
    const [[{ total_patients }]] = await db.query(
      'SELECT COUNT(*) as total_patients FROM patients'
    );

    // New patients (registered this month)
    const [[{ new_patients }]] = await db.query(
      `SELECT COUNT(*) as new_patients FROM patients
       WHERE MONTH(created_at) = MONTH(CURRENT_DATE())
       AND YEAR(created_at) = YEAR(CURRENT_DATE())`
    );

    // Old patients (registered before this month)
    const [[{ old_patients }]] = await db.query(
      `SELECT COUNT(*) as old_patients FROM patients
       WHERE created_at < DATE_FORMAT(CURRENT_DATE(), '%Y-%m-01')`
    );

    // Male patients
    const [[{ male_patients }]] = await db.query(
      `SELECT COUNT(*) as male_patients FROM patients WHERE gender = 'Male'`
    );

    // Female patients
    const [[{ female_patients }]] = await db.query(
      `SELECT COUNT(*) as female_patients FROM patients WHERE gender = 'Female'`
    );

    // Other gender patients
    const [[{ other_patients }]] = await db.query(
      `SELECT COUNT(*) as other_patients FROM patients WHERE gender = 'Others'`
    );

    // Children (age below 18)
    const [[{ children }]] = await db.query(
      `SELECT COUNT(*) as children FROM patients
       WHERE TIMESTAMPDIFF(YEAR, dob, CURDATE()) < 18`
    );

    // In-patients
    const [[{ in_patients }]] = await db.query(
      `SELECT COUNT(*) as in_patients FROM case_sheets WHERE type_of_case = 'IP'`
    );

    // CGHS patients
    const [[{ cghs }]] = await db.query(
      `SELECT COUNT(*) as cghs FROM case_sheets WHERE type_of_case = 'CGHS'`
    );

    // MLC patients
    const [[{ mlc }]] = await db.query(
      `SELECT COUNT(*) as mlc FROM case_sheets WHERE type_of_case = 'MLC'`
    );

    // Referred in
    const [[{ referred_in }]] = await db.query(
      `SELECT COUNT(*) as referred_in FROM case_sheets WHERE referred_in = TRUE`
    );

    // Referred out
    const [[{ referred_out }]] = await db.query(
      `SELECT COUNT(*) as referred_out FROM case_sheets WHERE referred_out = TRUE`
    );

    // Number of employees (active doctors)
    const [[{ employees }]] = await db.query(
      `SELECT COUNT(*) as employees FROM doctors WHERE is_active = TRUE`
    );

    res.json({
      success: true,
      data: {
        total_patients,
        new_patients,
        old_patients,
        male_patients,
        female_patients,
        other_patients,
        children,
        in_patients,
        cghs,
        mlc,
        referred_in,
        referred_out,
        employees
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getKpiCards };
