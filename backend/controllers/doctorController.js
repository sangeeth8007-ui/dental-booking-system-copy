const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET all doctors with department name and email
const getAllDoctors = async (req, res) => {
  try {
    const [doctors] = await db.query(`
      SELECT d.id, d.emp_id, d.name, d.phone_primary, d.phone_secondary,
             d.designation, d.specialization, d.role_title,
             d.profile_image, d.experience, d.department_id, d.created_at,
             dep.name AS department,
             u.email
      FROM doctors d
      LEFT JOIN departments dep ON d.department_id = dep.id
      LEFT JOIN users u ON d.user_id = u.id
      WHERE d.is_active = TRUE
      ORDER BY d.created_at DESC
    `);
    res.json({ success: true, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET all departments for dropdown
const getDepartments = async (req, res) => {
  try {
    const [departments] = await db.query(
      'SELECT id, name FROM departments WHERE is_active = TRUE ORDER BY name'
    );
    res.json({ success: true, data: departments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST add new doctor
const addDoctor = async (req, res) => {
  const {
    name, email, password,
    phone_primary, phone_secondary,
    designation, department_id,
    specialization, role_title, experience
  } = req.body;

  if (!name || !email || !password || !phone_primary) {
    return res.status(400).json({ success: false, message: 'Name, email, password and primary phone are required' });
  }

  try {
    // Generate emp_id as SRMDH-0001
    const [[{ count }]] = await db.query('SELECT COUNT(*) as count FROM doctors');
    const empId = `SRMDH-${String(count + 1).padStart(4, '0')}`;

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert into users table
    const [userResult] = await db.query(
      'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
      [email, hashedPassword, 'doctor']
    );
    const userId = userResult.insertId;

    // Insert into doctors table
    await db.query(
      `INSERT INTO doctors
        (user_id, emp_id, name, phone_primary, phone_secondary, designation, department_id, specialization, role_title, experience)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, empId, name, phone_primary, phone_secondary || null, designation, department_id, specialization, role_title, experience]
    );

    res.status(201).json({ success: true, message: 'Doctor added successfully', emp_id: empId });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT update doctor
const updateDoctor = async (req, res) => {
  const { id } = req.params;
  const {
    name, email,
    phone_primary, phone_secondary,
    designation, department_id,
    specialization, role_title, experience
  } = req.body;

  try {
    const [[doctor]] = await db.query('SELECT user_id FROM doctors WHERE id = ? AND is_active = TRUE', [id]);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    // Update doctors table
    await db.query(
      `UPDATE doctors
       SET name=?, phone_primary=?, phone_secondary=?, designation=?,
           department_id=?, specialization=?, role_title=?, experience=?
       WHERE id=?`,
      [name, phone_primary, phone_secondary || null, designation, department_id, specialization, role_title, experience, id]
    );

    // Update email in users table
    if (email) {
      await db.query('UPDATE users SET email=? WHERE id=?', [email, doctor.user_id]);
    }

    res.json({ success: true, message: 'Doctor updated successfully' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE soft delete doctor
const deleteDoctor = async (req, res) => {
  const { id } = req.params;

  try {
    const [[doctor]] = await db.query('SELECT user_id FROM doctors WHERE id = ? AND is_active = TRUE', [id]);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    await db.query('UPDATE doctors SET is_active = FALSE WHERE id = ?', [id]);
    await db.query('UPDATE users SET is_active = FALSE WHERE id = ?', [doctor.user_id]);

    res.json({ success: true, message: 'Doctor deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllDoctors, getDepartments, addDoctor, updateDoctor, deleteDoctor };
