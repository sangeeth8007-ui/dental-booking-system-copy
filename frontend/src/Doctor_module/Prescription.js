import React, { useState, useEffect } from "react";
import "./Prescription.css";
import "./pdf.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import logo from "../Assets/home_images/logo_final1.png"

const Prescription = () => {

  const medicineOptions = [
    "Paracetamol","Amoxicillin","Ibuprofen","Cetirizine",
    "Metformin","Aspirin","Azithromycin","Omeprazole"
  ];

  const emptyRow = {
    type: "",
    name: "",
    dosage: { M: false, AN: false, E: false, N: false },
    quantityPerIntake: "",
    food: "",
    duration: "",
    notes: ""
  };

  const [patientDetails, setPatientDetails] = useState({
    name: "", id: "", age: "", gender: "", date: "",
    complaint: "", diagnosis: ""
  });

  const [medicines, setMedicines] = useState([emptyRow]);
  const [advice, setAdvice] = useState("");
  const [nextVisit, setNextVisit] = useState("");

  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(null);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3001/patients")
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          setNextVisit(data[0].nextVisit || "");
        }
      });
  }, []);

  const handlePatientChange = (field, value) => {
    setPatientDetails(prev => ({ ...prev, [field]: value }));
  };

  const handleChange = (index, field, value) => {
    const updated = [...medicines];
    updated[index][field] = value;
    setMedicines(updated);
  };

  const handleDosageToggle = (index, time) => {
    const updated = [...medicines];
    updated[index].dosage[time] = !updated[index].dosage[time];
    setMedicines(updated);
  };

  const handleNameChange = (index, value) => {
    handleChange(index, "name", value);

    const filtered = medicineOptions.filter(med =>
      med.toLowerCase().includes(value.toLowerCase())
    );

    setFilteredSuggestions(filtered);
    setActiveSuggestionIndex(index);
  };

  const selectSuggestion = (index, value) => {
    const updated = [...medicines];
    updated[index].name = value;
    setMedicines(updated);
    setFilteredSuggestions([]);
    setActiveSuggestionIndex(null);
  };

  const addRow = () => {
    setMedicines([...medicines, { ...emptyRow }]);
  };

  const removeRow = () => {
    if (medicines.length > 1) {
      setMedicines(medicines.slice(0, -1));
    }
  };

  const calculateTotal = (dosage, days, qtyPerIntake) => {
    const times = Object.values(dosage).filter(Boolean).length;
    const d = parseInt(days) || 0;
    const q = parseFloat(qtyPerIntake) || 0;
    return Math.ceil(times * d * q);
  };

  // ✅ PDF DOWNLOAD
  const handlePrint = async () => {
    const element = document.getElementById("pdf-content");

    const canvas = await html2canvas(element, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF("p", "mm", "a4");

    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save("Prescription.pdf");
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    const data = {
      patientDetails,
      medicines,
      advice,
      nextVisit,
      createdAt: new Date().toISOString()
    };

    try {
      const response = await fetch("http://localhost:3001/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        alert("Prescription saved successfully ✅");

        setPatientDetails({
          name: "", id: "", age: "", gender: "", date: "",
          complaint: "", diagnosis: ""
        });

        setMedicines([emptyRow]);
        setAdvice("");
        setFilteredSuggestions([]);
        setActiveSuggestionIndex(null);

      } else {
        alert("Failed to save");
      }
    } catch (error) {
      console.error(error);
      alert("Server error");
    }
  };

  return (
    <div className="prescription-container">

      {/* HEADER */}
      <div className="header">
        <button className="back-btn">← Back to Dashboard</button>

        <div className="logo-section">

          <div className="logo-placeholder">  </div>
          <h2>Department of Dentistry</h2>
        </div>

        <h3 className="title">Prescription</h3>
      </div>

      {/* PATIENT */}
      <div className="patient-section">
        <div className="row">
          <input type="text" placeholder="Patient Name"
            value={patientDetails.name}
            onChange={(e)=>handlePatientChange("name",e.target.value)} />

          <input type="number" placeholder="ID"
            value={patientDetails.id}
            onChange={(e)=>handlePatientChange("id",e.target.value)} />

          <input type="number" placeholder="Age"
            value={patientDetails.age}
            onChange={(e)=>handlePatientChange("age",e.target.value)} />

          <select value={patientDetails.gender}
            onChange={(e)=>handlePatientChange("gender",e.target.value)}>
            <option value="">Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Others</option>
          </select>

          <input type="date"
            value={patientDetails.date}
            onChange={(e)=>handlePatientChange("date",e.target.value)} />
        </div>

        <textarea placeholder="Chief Complaint"
          value={patientDetails.complaint}
          onChange={(e)=>handlePatientChange("complaint",e.target.value)} />

        <textarea placeholder="Diagnosis"
          value={patientDetails.diagnosis}
          onChange={(e)=>handlePatientChange("diagnosis",e.target.value)} />
      </div>

      {/* TABLE */}
      <table className="prescription-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Type</th>
            <th>Medicine Name</th>
            <th>Dosage</th>
            <th>Qty/Intake</th>
            <th>Food</th>
            <th>Days</th>
            <th>As Needed</th>
            <th>Total Qty</th>
          </tr>
        </thead>

        <tbody>
          {medicines.map((med, index) => (
            <tr key={index}>
              <td>{index + 1}</td>

              <td>
                <select value={med.type}
                  onChange={(e)=>handleChange(index,"type",e.target.value)}>
                  <option value="">Select</option>
                  <option>Tablet</option>
                  <option>Syrup</option>
                  <option>Ointment</option>
                </select>
              </td>

              <td className="suggestion-box">
                <input
                  type="text"
                  value={med.name}
                  onChange={(e)=>handleNameChange(index,e.target.value)}
                  onBlur={() =>
                    setTimeout(() => {
                      setFilteredSuggestions([]);
                      setActiveSuggestionIndex(null);
                    }, 200)
                  }
                />

                {activeSuggestionIndex === index &&
                  filteredSuggestions.length > 0 && (
                    <div className="suggestions">
                      {filteredSuggestions.map((sug, i) => (
                        <div key={i}
                          onMouseDown={() => selectSuggestion(index, sug)}>
                          {sug}
                        </div>
                      ))}
                    </div>
                  )}
              </td>

              <td className="dosage">
                {["M","AN","E","N"].map(time=>(
                  <div key={time}
                    className={`dose-box ${med.dosage[time]?"active":""}`}
                    onClick={()=>handleDosageToggle(index,time)}>
                    {time}
                  </div>
                ))}
              </td>

              <td>
                <input type="number" step="0.5"
                  value={med.quantityPerIntake}
                  onChange={(e)=>handleChange(index,"quantityPerIntake",e.target.value)} />
              </td>

              <td>
                <select value={med.food}
                  onChange={(e)=>handleChange(index,"food",e.target.value)}>
                  <option value="">Select</option>
                  <option value="Before">BF</option>
                  <option value="After">AF</option>
                </select>
              </td>

              <td>
                <input type="number"
                  value={med.duration}
                  onChange={(e)=>handleChange(index,"duration",e.target.value)} />
              </td>

              <td>
                <input type="text"
                  value={med.notes}
                  onChange={(e)=>handleChange(index,"notes",e.target.value)} />
              </td>

              <td>
                <input type="text"
                  value={calculateTotal(med.dosage, med.duration, med.quantityPerIntake)}
                  readOnly />
              </td>

            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display:"flex", gap:"10px", marginTop:"15px" }}>
        <button className="add-btn" onClick={addRow}>Add Medicine</button>
        <button className="add-btn" onClick={removeRow}>Remove</button>
      </div>

      <div className="advice-section">
        <textarea rows="6" value={advice}
          onChange={(e)=>setAdvice(e.target.value)} />
      </div>

      <div className="visit-section">
        <input type="date" value={nextVisit} readOnly />
      </div>

      <div className="buttons">
        <button className="save-btn" onClick={handleSavePrescription}>
          Save
        </button>
        <button className="print-btn" onClick={handlePrint}>
          Download PDF
        </button>
      </div>

      {/* HIDDEN PDF */}
      <div id="pdf-content" style={{ position: "absolute", left: "-9999px" }}>
  <div className="pdf-container">

    {/* HEADER */}
    <div className="pdf-header">
      <div>
        <h2>SRM Dental College</h2>
        <p>Ramapuram, Chennai - 600089</p>
      </div>

      <div className="pdf-right">
        <p>SRM Dental College Hospital</p>
        <p>Contact: +91 4422490526</p>
        <p>Email: info@srmdental.ac.in</p>
      </div>
    </div>

    <hr />

    {/* PATIENT INFO */}
    <div className="pdf-patient">
      <div>
        <p><b>Name:</b> {patientDetails.name}</p>
        <p><b>Patient ID:</b> {patientDetails.id}</p>
      </div>

      <div>
        <p><b>Age:</b> {patientDetails.age}</p>
        <p><b>Date:</b> {patientDetails.date}</p>
      </div>
    </div>

    {/* TABLE */}
    <table className="pdf-table">
      <thead>
        <tr>
          <th>S.No</th>
          <th>Type</th>
          <th>Medicine</th>
          <th>Dosage</th>
          <th>Food</th>
          <th>Days</th>
          <th>Total</th>
        </tr>
      </thead>

      <tbody>
        {medicines.map((med, i) => (
          <tr key={i}>
            <td>{i + 1}</td>
            <td>{med.type}</td>
            <td>{med.name}</td>
            <td>
              {["M","AN","E","N"].map(t => med.dosage[t] ? t : "").join("-")}
            </td>
            <td>{med.food}</td>
            <td>{med.duration}</td>
            <td>
              {calculateTotal(med.dosage, med.duration, med.quantityPerIntake)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>

    {/* ADVICE */}
    <div className="pdf-advice">
      <ul>
        {advice.split("\n").map((line, i) => (
          <li key={i}>{line}</li>
        ))}
      </ul>
    </div>

    {/* FOOTER */}
    <div className="pdf-footer">
      <p><b>Next Visit:</b> {nextVisit}</p>

      <div className="signature">
        <p>______________________</p>
        <p>Doctor Signature</p>
      </div>
    </div>

  </div>
</div>
</div>
  );
};

export default Prescription;