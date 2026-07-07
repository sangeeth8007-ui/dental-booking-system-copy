import api from "../utils/api";

// ── New backend auth ──────────────────────────────────────────────
export const loginUser = async (email, password) => {
  try {
    const json = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    return json;
  } catch (err) {
    return { success: false, message: "Server error. Please try again." };
  }
};

// ── Legacy json-server functions (patient signup/profile) ─────────
const API_URL = "http://localhost:3001";

const getNextPatientId = async () => {
  try {
    const response = await fetch(`${API_URL}/patients_details`);
    const patients = await response.json();
    if (patients.length === 0) return "1";
    const maxId = patients.reduce((max, p) => {
      const num = Number(p.id);
      return isNaN(num) ? max : Math.max(max, num);
    }, 0);
    return String(maxId + 1);
  } catch (error) {
    console.error("Error getting next ID:", error);
    return "1";
  }
};

export const registerPatient = async (patientData) => {
  try {
    const nextId = await getNextPatientId();
    const newPatient = {
      id: String(nextId),
      ...patientData,
      createdAt: new Date().toISOString(),
    };
    const response = await fetch(`${API_URL}/patients_details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPatient),
    });
    if (!response.ok) throw new Error("Failed to register");
    const savedPatient = await response.json();
    return { success: true, patientId: savedPatient.id };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const loginPatient = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/patients_details`);
    const patients = await response.json();
    const patient = patients.find(p => p.email === email && p.password === password);
    if (patient) return { success: true, patientId: patient.id };
    return { success: false, error: "Invalid credentials" };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const loginDoctor = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/doctors`);
    const doctors = await response.json();
    const doctor = doctors.find(d => d.email === email && d.password === password);
    if (doctor) return { success: true, doctorId: doctor.doctorId, doctorName: doctor.doctorName };
    return { success: false, error: "Invalid doctor credentials" };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const getPatientById = async (patientId) => {
  try {
    const response = await fetch(`${API_URL}/patients_details/${patientId}`);
    if (!response.ok) throw new Error("Patient not found");
    const patient = await response.json();
    return { success: true, patient };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const updatePatient = async (patientId, patientData) => {
  try {
    const response = await fetch(`${API_URL}/patients_details/${patientId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patientData),
    });
    if (!response.ok) throw new Error("Failed to update");
    const updatedPatient = await response.json();
    return { success: true, patient: updatedPatient };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const checkEmailExists = async (email) => {
  try {
    const response = await fetch(`${API_URL}/patients_details`);
    const patients = await response.json();
    return patients.some(p => p.email === email);
  } catch (error) {
    console.error("Error checking email:", error);
    return false;
  }
};
