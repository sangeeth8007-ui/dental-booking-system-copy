import { useEffect, useState } from "react";
import "../styles/AssignDoctor.css";
import Sidebar from "../components/Sidebar.js";
import "../styles/DoctorTable.css";
import api from "../../utils/api";

function AssignDoctor() {
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);

  const emptyDoctor = {
    name: "",
    email: "",
    password: "",
    phone_primary: "",
    phone_secondary: "",
    designation: "",
    department_id: "",
    specialization: "",
    role_title: "",
    experience: ""
  };

  const [doctor, setDoctor] = useState(emptyDoctor);

  // Fetch all active doctors from our backend
  const fetchDoctors = async () => {
    try {
      const json = await api("/doctors");
      if (json.success) setDoctors(json.data);
    } catch (err) {
      console.error("Error fetching doctors:", err);
    }
  };

  const fetchDepartments = async () => {
    try {
      const json = await api("/doctors/departments");
      if (json.success) setDepartments(json.data);
    } catch (err) {
      console.error("Error fetching departments:", err);
    }
  };

  useEffect(() => {
    fetchDoctors();
    fetchDepartments();
  }, []);

  const handleChange = (e) => {
    setDoctor({ ...doctor, [e.target.name]: e.target.value });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setDoctor(emptyDoctor);
  };

  // Add or update doctor
  const handleSubmit = async () => {
    if (
      !doctor.name.trim() ||
      !doctor.email.trim() ||
      !doctor.phone_primary.trim() ||
      !doctor.designation.trim() ||
      !doctor.department_id ||
      !doctor.specialization.trim() ||
      !doctor.role_title.trim()
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (!editId && !doctor.password.trim()) {
      alert("Password is required.");
      return;
    }

    try {
      const endpoint = editId ? `/doctors/${editId}` : "/doctors";
      const method = editId ? "PUT" : "POST";

      const json = await api(endpoint, {
        method,
        body: JSON.stringify(doctor)
      });

      if (json.success) {
        alert(editId ? "Doctor updated successfully" : `Doctor added. Emp ID: ${json.emp_id}`);
        fetchDoctors();
        closeForm();
      } else {
        alert(json.message || "Something went wrong");
      }
    } catch (err) {
      console.error("Submit error:", err);
    }
  };

  // Load doctor into form for editing
  const handleEdit = (doc) => {
    setEditId(doc.id);
    setDoctor({
      name: doc.name || "",
      email: doc.email || "",
      password: "",
      phone_primary: doc.phone_primary || "",
      phone_secondary: doc.phone_secondary || "",
      designation: doc.designation || "",
      department_id: doc.department_id || "",
      specialization: doc.specialization || "",
      role_title: doc.role_title || "",
      experience: doc.experience || ""
    });
    setShowForm(true);
  };

  // Soft delete doctor
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this doctor?")) return;
    try {
      const json = await api(`/doctors/${id}`, { method: "DELETE" });
      if (json.success) {
        alert("Doctor deleted successfully");
        fetchDoctors();
      } else {
        alert(json.message || "Delete failed");
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  return (
    <div className="layout">
      <Sidebar />
      <div className="dashboard">

        <div className="assign-btn-container">
          <button className="docassign-btn" onClick={() => setShowForm(true)}>
            Assign an Employee
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="assign-modal-backdrop" onClick={closeForm}>
            <div className="assign-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={closeForm}>✕</button>
              <div className="form-card">
                <h2>{editId ? "Edit Employee" : "Assign an Employee"}</h2>

                <div className="form-group">
                  <label>Name</label>
                  <input type="text" name="name" placeholder="Enter name"
                    value={doctor.name} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input type="email" name="email" placeholder="Enter email"
                    value={doctor.email} onChange={handleChange} />
                </div>

                {/* Password only shown when adding new doctor */}
                {!editId && (
                  <div className="form-group">
                    <label>Password</label>
                    <input type="password" name="password" placeholder="Enter password"
                      value={doctor.password} onChange={handleChange} />
                  </div>
                )}

                <div className="form-group">
                  <label>Primary Phone</label>
                  <input type="text" name="phone_primary" placeholder="Enter primary phone"
                    value={doctor.phone_primary} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Secondary Phone (Optional)</label>
                  <input type="text" name="phone_secondary" placeholder="Enter secondary phone"
                    value={doctor.phone_secondary} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Designation</label>
                  <input type="text" name="designation" placeholder="Enter designation"
                    value={doctor.designation} onChange={handleChange} />
                </div>

                {/* Department dropdown loaded from backend */}
                <div className="form-group">
                  <label>Department</label>
                  <select name="department_id" value={doctor.department_id} onChange={handleChange}>
                    <option value="">Select Department</option>
                    {departments.map((dep) => (
                      <option key={dep.id} value={dep.id}>{dep.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Specialization</label>
                  <input type="text" name="specialization" placeholder="Enter specialization"
                    value={doctor.specialization} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Role</label>
                  <input type="text" name="role_title" placeholder="Enter role"
                    value={doctor.role_title} onChange={handleChange} />
                </div>

                <div className="form-group">
                  <label>Experience</label>
                  <input type="text" name="experience" placeholder="e.g. 5+ Years"
                    value={doctor.experience} onChange={handleChange} />
                </div>

                <div className="form-actions">
                  <button className="submit-btn" onClick={handleSubmit}>
                    {editId ? "Update Employee" : "Assign an Employee"}
                  </button>
                  <button className="backk-btn" onClick={closeForm}>Cancel</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Doctors Table */}
        <div className="doctors-container">
          <h2 className="title">Employee List</h2>
          <table className="doctors-table">
            <thead>
              <tr>
                <th>Employee Name</th>
                <th>Emp ID</th>
                <th>Designation</th>
                <th>Department</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.length > 0 ? (
                doctors.map((doc) => (
                  <tr key={doc.id}>
                    <td>{doc.name}</td>
                    <td>{doc.emp_id}</td>
                    <td>{doc.designation}</td>
                    <td>{doc.department}</td>
                    <td>{doc.email}</td>
                    <td>{doc.phone_primary}</td>
                    <td>
                      <button className="edit-btn" onClick={() => handleEdit(doc)}>Edit</button>
                      <button className="delete-btn" onClick={() => handleDelete(doc.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="no-data">No doctors available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

export default AssignDoctor;
