import React, { useEffect, useState } from "react";
import "../styles/DoctorHome.css";
import DoctorSidebar from "../components/DoctorSidebar";

const DoctorHome = () => {
  const [cards, setCards] = useState([]);
  const [doctorInfo, setDoctorInfo] = useState({});

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const doctorName =
        localStorage.getItem("doctorName");

      const [
        casesRes,
        patientsRes,
        doctorsRes,
      ] = await Promise.all([
        fetch("http://localhost:3001/casesheets"),
        fetch("http://localhost:3001/patients_details"),
        fetch("http://localhost:3001/doctors"),
      ]);

      const casesheets =
        await casesRes.json();

      const patients =
        await patientsRes.json();

      const doctors =
        await doctorsRes.json();

      // Logged-in doctor details
      const loggedDoctor =
        doctors.find(
          (d) =>
            d.doctorName === doctorName
        );

      setDoctorInfo(
        loggedDoctor || {}
      );

      // Doctor specific cases
      const doctorCases =
        casesheets.filter(
          (c) =>
            c.doctorName === doctorName
        );

      // ===== PATIENT COUNT =====

      const noOfPatients =
        doctorCases.length;

      // ===== APPROVED / REDO =====

      const redo =
        doctorCases.filter(
          (c) =>
            c.rejected === true
        ).length;

      const approved =
        doctorCases.filter(
          (c) =>
            c.rejected !== true
        ).length;

      // ===== GENDER COUNTS =====

      let male = 0;
      let female = 0;
      let others = 0;

      doctorCases.forEach((cs) => {
        const patient =
          patients.find(
            (p) =>
              p.id ===
              cs.patientId
          );

        if (!patient) return;

        if (
          patient.gender === "Male"
        )
          male++;
        else if (
          patient.gender ===
          "Female"
        )
          female++;
        else others++;
      });

      // ===== OLD / NEW =====

      const patientVisitCount =
        {};

      casesheets.forEach((cs) => {
        patientVisitCount[
          cs.patientId
        ] =
          (patientVisitCount[
            cs.patientId
          ] || 0) + 1;
      });

      let newPatients = 0;
      let oldPatients = 0;

      doctorCases.forEach((cs) => {
        if (
          patientVisitCount[
            cs.patientId
          ] > 1
        ) {
          oldPatients++;
        } else {
          newPatients++;
        }
      });

      setCards([
        {
          title:
            "No of Patients",
          value: noOfPatients,
        },
        {
          title:
            "New Patients",
          value: newPatients,
        },
        {
          title:
            "Old Patients",
          value: oldPatients,
        },
        {
          title: "Male",
          value: male,
        },
        {
          title: "Female",
          value: female,
        },
        {
          title: "Others",
          value: others,
        },
        {
          title: "Approved",
          value: approved,
        },
        {
          title: "Redo",
          value: redo,
        },
      ]);

    } catch (error) {
      console.error(
        "Error loading dashboard:",
        error
      );
    }
  };

  return (
    <div className="layout">
      <DoctorSidebar />

      <div className="dashboard">

        <div className="dashboard-header">

  <h2 className="dashboard-overview">
    Dashboard Overview
  </h2>

  <div className="doctor-profile">
    <h3>
      {doctorInfo.doctorName}
    </h3>

    <p>
      {doctorInfo.department}
    </p>
  </div>

</div>

        

        {/* TILES */}

        <div className="card-grid">
          {cards.map(
            (card, index) => (
              <div
                className="card"
                key={index}
              >
                <h4>
                  {card.title}
                </h4>

                <h2>
                  {card.value}
                </h2>
              </div>
            )
          )}
        </div>

      </div>
    </div>
  );
};

export default DoctorHome;