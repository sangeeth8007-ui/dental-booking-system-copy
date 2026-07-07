const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  try {
    // Find user by email
    const [users] = await db.query(
      'SELECT id, email, password, role FROM users WHERE email = ? AND is_active = TRUE',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const user = users[0];

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    // Get extra profile info based on role
    let profileInfo = {};

    if (user.role === 'doctor') {
      const [doctors] = await db.query(
        'SELECT id as doctor_id, name, emp_id, designation, department_id FROM doctors WHERE user_id = ? AND is_active = TRUE',
        [user.id]
      );
      if (doctors.length > 0) {
        profileInfo = doctors[0];
      }
    } else if (user.role === 'hod') {
      const [hods] = await db.query(
        'SELECT id as doctor_id, name, emp_id FROM doctors WHERE user_id = ? AND is_active = TRUE',
        [user.id]
      );
      if (hods.length > 0) {
        profileInfo = hods[0];
      }
    } else if (user.role === 'patient') {
      const [patients] = await db.query(
        'SELECT id as patient_id, name FROM patients WHERE user_id = ? AND is_active = TRUE',
        [user.id]
      );
      if (patients.length > 0) {
        profileInfo = patients[0];
      }
    }

    // Generate JWT token (24 hour expiry)
    const token = jwt.sign(
      { user_id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        ...profileInfo,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { login };
