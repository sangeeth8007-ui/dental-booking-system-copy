import React, { useState, useEffect } from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import "./Prescription.css";
import "./pdf.css";
import Header from "../../components/Header/Header";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { patientManagementPath } from '../../../routes';

const PRESCRIPTIONS_URL = 'http://localhost:3003/prescriptions';

const Prescription = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: routeId } = useParams(); // can be prescription id (preferred) or patient id fallback

  const medicineOptions = [
    "Paracetamol",
    "Amoxicillin",
    "Ibuprofen",
    "Cetirizine",
    "Metformin",
    "Aspirin",
    "Azithromycin",
    "Omeprazole",
  ];

  const emptyRow = {
    type: "",
    name: "",
    dosage: { M: false, AN: false, E: false, N: false },
    quantityPerIntake: "",
    food: "",
    duration: "",
    notes: "",
  };

  const [patientId, setPatientId] = useState(null);
  const [prescriptionId, setPrescriptionId] = useState(null);

  const [patientDetails, setPatientDetails] = useState({
    name: "",
    id: "",
    age: "",
    gender: "",
    date: null,
    complaint: "",
    diagnosis: "",
  });

  const [advice, setAdvice] = useState("");
  const [medicines, setMedicines] = useState([emptyRow]);
  const [nextVisit, setNextVisit] = useState("");

  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(null);
  const [filteredSuggestions, setFilteredSuggestions] = useState([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const toSafeDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const calculateAgeFromDob = (dobValue) => {
    if (!dobValue) return "";
    const dob = new Date(dobValue);
    if (Number.isNaN(dob.getTime())) return "";
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    return age >= 0 ? String(age) : "";
  };

  useEffect(() => {
    const stateFormData = location.state?.formData;

    const idFromState =
      stateFormData?.id || stateFormData?.patientInfo?.patientId || null;

    const resolvedPatientIdFromState = idFromState || null;
    if (resolvedPatientIdFromState) setPatientId(resolvedPatientIdFromState);

    if (stateFormData?.patientInfo) {
      const p = stateFormData.patientInfo;
      const dob = p.dob || stateFormData?.dob || "";
      const calculatedAge = calculateAgeFromDob(dob);

      const consultationDate =
        stateFormData?.consultation?.date ||
        stateFormData?.consultationInfo?.date ||
        null;

      setPatientDetails((prev) => ({
        ...prev,
        name: p.fullName || prev.name,
        id: p.patientId || String(resolvedPatientIdFromState || prev.id || ""),
        age: calculatedAge || prev.age,
        gender: p.gender || prev.gender,
        date: toSafeDate(consultationDate) || prev.date,
        complaint: stateFormData?.presentComplaints || prev.complaint,
        diagnosis: stateFormData?.page3Data?.finalDiagnosis || prev.diagnosis,
      }));

      const caseSheetNextVisit =
        stateFormData?.page3Data?.nextVisitDate ||
        stateFormData?.nextVisit ||
        "";
      if (caseSheetNextVisit) setNextVisit(caseSheetNextVisit);
    }

    const loadPrescriptionById = async (id) => {
      try {
        const res = await fetch(`${PRESCRIPTIONS_URL}/${id}`);
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    };

    const loadLatestPrescriptionByPatientId = async (pid) => {
      try {
        const res = await fetch(
          `${PRESCRIPTIONS_URL}/${pid}`
        );
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    };

    const loadPatientById = async (id) => {
      try {
        const res = await fetch(`http://localhost:3001/patients_details/${id}`);
        if (!res.ok) throw new Error("Failed to load patient");
        return await res.json();
      } catch (err) {
        console.error(err);
        return null;
      }
    };

    const hydrate = async () => {
      // 1) Try route id as prescription id (specific by id)
      if (routeId) {
        const pr = await loadPrescriptionById(routeId);
        if (pr) {
          setPrescriptionId(pr.id || null);
          setPatientId(pr.patientRefId || null);

          setPatientDetails((prev) => ({
            ...prev,
            ...(pr.patientDetails || {}),
            date: toSafeDate(pr?.patientDetails?.date) || prev.date,
          }));

          setMedicines(
            Array.isArray(pr.medicines) && pr.medicines.length > 0
              ? pr.medicines
              : [emptyRow]
          );
          setAdvice(pr.advice || "");
          setNextVisit(pr.nextVisit || "");

          if (pr.patientRefId) {
            const patient = await loadPatientById(pr.patientRefId);
            if (patient) {
              const dob = patient?.patientInfo?.dob || patient?.dob || "";
              const calculatedAge = calculateAgeFromDob(dob);

              const consultationDate =
                patient?.consultation?.date ||
                patient?.consultationInfo?.date ||
                null;

              setPatientDetails((prev) => ({
                ...prev,
                name:
                  prev.name ||
                  patient?.patientInfo?.fullName ||
                  `${patient?.firstName || ""} ${patient?.lastName || ""}`.trim(),
                id:
                  prev.id ||
                  patient?.patientInfo?.patientId ||
                  String(patient?.id || pr.patientRefId),
                age: prev.age || calculatedAge,
                gender:
                  prev.gender ||
                  patient?.patientInfo?.gender ||
                  patient?.gender ||
                  "",
                date: prev.date || toSafeDate(consultationDate),
                complaint: prev.complaint || patient?.presentComplaints || "",
                diagnosis: prev.diagnosis || patient?.page3Data?.finalDiagnosis || "",
              }));

              if (!pr.nextVisit) {
                const caseSheetNextVisit =
                  patient?.page3Data?.nextVisitDate || patient?.nextVisit || "";
                if (caseSheetNextVisit) setNextVisit(caseSheetNextVisit);
              }
            }
          }
          return;
        }
      }

      // 2) fallback as patient flow
      const fallbackPatientId = resolvedPatientIdFromState || routeId || null;
      if (!fallbackPatientId) return;

      setPatientId(fallbackPatientId);

      // NEW: if opened by patient id, load latest saved prescription for that patient
      const latestPr = await loadLatestPrescriptionByPatientId(fallbackPatientId);
      if (latestPr) {
        setPrescriptionId(latestPr.id || null);

        setPatientDetails((prev) => ({
          ...prev,
          ...(latestPr.patientDetails || {}),
          date: toSafeDate(latestPr?.patientDetails?.date) || prev.date,
        }));

        setMedicines(
          Array.isArray(latestPr.medicines) && latestPr.medicines.length > 0
            ? latestPr.medicines
            : [emptyRow]
        );
        setAdvice(latestPr.advice || "");
        setNextVisit(latestPr.nextVisit || "");
      }

      const patient = await loadPatientById(fallbackPatientId);
      if (!patient) return;

      const dob = patient?.patientInfo?.dob || patient?.dob || "";
      const calculatedAge = calculateAgeFromDob(dob);

      const consultationDate =
        patient?.consultation?.date ||
        patient?.consultationInfo?.date ||
        null;

      setPatientDetails((prev) => ({
        ...prev,
        name:
          prev.name ||
          patient?.patientInfo?.fullName ||
          `${patient?.firstName || ""} ${patient?.lastName || ""}`.trim() ||
          "",
        id:
          prev.id ||
          patient?.patientInfo?.patientId ||
          String(patient?.id || fallbackPatientId),
        age: prev.age || calculatedAge,
        gender: prev.gender || patient?.patientInfo?.gender || patient?.gender || "",
        date: prev.date || toSafeDate(consultationDate),
        complaint: prev.complaint || patient?.presentComplaints || "",
        diagnosis: prev.diagnosis || patient?.page3Data?.finalDiagnosis || "",
      }));

      if (!latestPr?.nextVisit) {
        const caseSheetNextVisit =
          patient?.page3Data?.nextVisitDate || patient?.nextVisit || "";
        if (caseSheetNextVisit) setNextVisit(caseSheetNextVisit);
      }
    };

    hydrate();
  }, [location.state, routeId]);

  const handlePatientChange = (field, value) => {
    setPatientDetails((prev) => ({ ...prev, [field]: value }));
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

    const filtered = medicineOptions.filter((med) =>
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

  const formatDate = (date) => {
    if (!date) return "";
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return "";

    const day = String(d.getDate()).padStart(2, "0");
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const year = d.getFullYear();

    return `${day}-${month}-${year}`;
  };

  const handleSavePrescription = async (e) => {
  e.preventDefault();

  const data = {
    patientRefId: patientId || null,
    patientDetails: {
      ...patientDetails,
      date: patientDetails.date ? patientDetails.date.toISOString() : null,
    },
    medicines,
    advice,
    nextVisit,
    createdAt: prescriptionId ? undefined : new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (data.createdAt === undefined) delete data.createdAt;

  try {
    const recordId = String(patientId || patientDetails.id || prescriptionId || "").trim();
    if (!recordId) {
      alert("Patient ID missing");
      return;
    }

    const payload = {
      ...data,
      id: recordId,
    };

    let response = await fetch(`${PRESCRIPTIONS_URL}/${recordId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      response = await fetch(PRESCRIPTIONS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    }

    if (response.ok) {
      const saved = await response.json();
      if (saved?.id) setPrescriptionId(saved.id);

      // ✅ Update appointment status to Completed for this patient
try {
  const patientCode = encodeURIComponent(String(patientDetails.id || "").trim());
  const apptRes = await fetch(
    `http://localhost:3001/appointments?patientId=${patientCode}`
  );

  if (apptRes.ok) {
    const appts = await apptRes.json();

    if (Array.isArray(appts) && appts.length > 0) {
      const targetAppt = [...appts].sort(
        (a, b) => new Date(b.bookedAt || 0) - new Date(a.bookedAt || 0)
      )[0];

      await fetch(`http://localhost:3001/appointments/${targetAppt.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Completed" }),
      });
    }
  }
} catch (statusErr) {
  console.error("Failed to update appointment status:", statusErr);
}

      alert(`Prescription ${prescriptionId ? "updated" : "saved"} successfully ✅`);
    } else {
      alert("Failed to save");
    }
  } catch (error) {
    console.error(error);
    alert("Server error");
  }
};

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

  const handleBackToDashboard = () => {
    navigate(patientManagementPath());
  };

  return (
    <div className="rx-prescription-container">
      <Header />
      <h2 className="rx-main-heading" style={{ margin: "10px 0 14px", textAlign: "left" }}>
        Prescription
      </h2>

      <div className="rx-patient-section">
        <div className="rx-row">
          <input
            type="text"
            placeholder="Patient Name"
            value={patientDetails.name}
            readOnly
          />

          <input
            type="number"
            placeholder="ID"
            value={patientDetails.id}
            readOnly
          />

          <input
            type="number"
            placeholder="Age"
            value={patientDetails.age}
            readOnly
          />

          <select value={patientDetails.gender} disabled>
            <option value="">Gender</option>
            <option>Male</option>
            <option>Female</option>
            <option>Others</option>
          </select>

          <input
            type="text"
            placeholder="Date"
            value={formatDate(patientDetails.date)}
            readOnly
          />
        </div>

        <textarea
          placeholder="Chief Complaint"
          value={patientDetails.complaint}
          readOnly
        />

        <textarea
          placeholder="Diagnosis"
          value={patientDetails.diagnosis}
          readOnly
        />
      </div>

      <table className="rx-prescription-table">
        <thead>
          <tr>
            <th>S.No</th>
            <th>Type</th>
            <th>Medicine Name</th>
            <th>
              Dosage
              <p>(M-AN-E-N)</p>
            </th>
            <th className="rx-small">Qty</th>
            <th>Food</th>
            <th className="rx-small">Days</th>
            <th>Total</th>
          </tr>
        </thead>

        <tbody>
          {medicines.map((med, index) => (
            <tr key={index}>
              <td>{index + 1}</td>

              <td>
                <select
                  value={med.type}
                  onChange={(e) => handleChange(index, "type", e.target.value)}
                >
                  <option value="">Select</option>
                  <option>Tablet</option>
                  <option>Syrup</option>
                  <option>Ointment</option>
                </select>
              </td>

              <td className="rx-suggestion-box">
                <input
                  type="text"
                  value={med.name}
                  onChange={(e) => handleNameChange(index, e.target.value)}
                  onBlur={() =>
                    setTimeout(() => {
                      setFilteredSuggestions([]);
                      setActiveSuggestionIndex(null);
                    }, 200)
                  }
                />

                {activeSuggestionIndex === index &&
                  filteredSuggestions.length > 0 && (
                    <div className="rx-suggestions">
                      {filteredSuggestions.map((sug, i) => (
                        <div key={i} onMouseDown={() => selectSuggestion(index, sug)}>
                          {sug}
                        </div>
                      ))}
                    </div>
                  )}
              </td>

              <td className="rx-dosage">
                {["M", "AN", "E", "N"].map((time) => (
                  <div
                    key={time}
                    className={`rx-dose-box ${med.dosage[time] ? "active" : ""}`}
                    onClick={() => handleDosageToggle(index, time)}
                  >
                    {time}
                  </div>
                ))}
              </td>

              <td>
                <input
                  type="text"
                  value={med.quantityPerIntake}
                  onChange={(e) =>
                    handleChange(index, "quantityPerIntake", e.target.value)
                  }
                />
              </td>

              <td>
                <select
                  value={med.food}
                  onChange={(e) => handleChange(index, "food", e.target.value)}
                >
                  <option value="">Select</option>
                  <option>BF</option>
                  <option>AF</option>
                </select>
              </td>

              <td>
                <input
                  type="number"
                  value={med.duration}
                  onChange={(e) => handleChange(index, "duration", e.target.value)}
                />
              </td>

              <td>{calculateTotal(med.dosage, med.duration, med.quantityPerIntake)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>
        <button className="rx-add-btn" onClick={addRow}>Add</button>
        <button className="rx-add-btn" onClick={removeRow}>Remove</button>
      </div>

      <div className="rx-advice-section">
        <textarea
          rows="6"
          placeholder="General Advice"
          value={advice}
          onChange={(e) => setAdvice(e.target.value)}
        />
      </div>

      <div className="rx-visit-section">
        <label style={{ display: "block", marginBottom: "6px", fontWeight: 600 }}>
          Next Visit Date
        </label>
        <input
          type="date"
          value={nextVisit}
          onChange={(e) => setNextVisit(e.target.value)}
        />
      </div>

      <div className="rx-buttons">
        <button className="rx-save-btn" onClick={handleSavePrescription}>
          Save
        </button>
        <button className="rx-save-btn" onClick={handlePrint}>
          Download PDF
        </button>
      </div>

      <div id="pdf-content" style={{ position: "absolute", left: "-9999px" }}>
        <div className="pdf-container">
          <Header title="Prescription" />

          <div className="pdf-patient-box">
            <div>
              <p><b>Name:</b> {patientDetails.name}</p>
              <p><b>Patient ID:</b> {patientDetails.id}</p>
            </div>

            <div>
              <p><b>Age:</b> {patientDetails.age}</p>
              <p><b>Date:</b> {formatDate(patientDetails.date)}</p>
            </div>
          </div>

          <table className="pdf-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Type</th>
                <th>Medicine Name</th>
                <th>Dosage (M-AN-E-N)</th>
                <th>Food</th>
                <th>Days</th>
                <th>Total Qty</th>
              </tr>
            </thead>

            <tbody>
              {medicines.map((med, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{med.type}</td>
                  <td>{med.name}</td>
                  <td>{["M", "AN", "E", "N"].map((t) => (med.dosage[t] ? "1" : "0")).join("-")}</td>
                  <td>{med.food}</td>
                  <td>{med.duration}</td>
                  <td>{calculateTotal(med.dosage, med.duration, med.quantityPerIntake)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="pdf-note">
            M - Morning | AN - Afternoon | E - Evening | N - Night
          </p>

          <div className="pdf-advice">
            <ul>
              {advice.split("\n").map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ul>
          </div>

          <div className="pdf-footer">
            <p><b>Next Visit:</b> {nextVisit}</p>

            <div className="pdf-sign">
              <p>________________________</p>
              <p>Doctor Signature</p>
            </div>
          </div>

          <p className="pdf-disclaimer">
            This prescription was generated digitally. Kindly consult a doctor
            for further advice if symptoms persist.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Prescription;
