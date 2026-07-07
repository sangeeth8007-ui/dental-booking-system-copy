import React, { useState, useEffect } from "react";
import DoctorSidebar from "../components/DoctorSidebar";
import "../styles/MyPerformance.css";
import OldNewPatientsPieChart from "../charts/OldNewPatientsPieChart";
import ApprovedRedoPieChart from "../charts/ApprovedRedoPieChart";

function MyPerformance() {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [allCases, setAllCases] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  const [isSearched, setIsSearched] = useState(false);

  // =========================
  // LOAD LOGGED-IN DOCTOR DATA
  // =========================

  useEffect(() => {
    const loadData = async () => {
      try {
        const doctorName =
          localStorage.getItem("doctorName");

        const res = await fetch(
          "http://localhost:3001/casesheets"
        );

        const json = await res.json();

        if (Array.isArray(json)) {
          const doctorCases = json.filter(
            (item) =>
              item.doctorName === doctorName
          );

          setAllCases(doctorCases);
        }

      } catch (err) {
        console.error(
          "Error loading casesheets:",
          err
        );
      }
    };

    loadData();
  }, []);

  // =========================
  // SEARCH
  // =========================

  const handleSearch = () => {

    const filtered = allCases.filter(
      (item) => {

        const itemDate =
          item.dateOfVisit;

        const dateMatch =
          (!fromDate ||
            itemDate >= fromDate) &&
          (!toDate ||
            itemDate <= toDate);

        return dateMatch;
      }
    );

    setFilteredData(filtered);
    setIsSearched(true);
  };

  // =========================
  // TILE CALCULATIONS
  // =========================

  const displayData = isSearched
    ? filteredData
    : allCases;

  const totalCases =
    displayData.length;

  const uniquePatients =
    new Set(
      displayData.map(
        (item) => item.patientId
      )
    ).size;

  const redo =
    displayData.filter(
      (item) =>
        item.rejected === true
    ).length;

  const approved =
    totalCases - redo;

  // =========================
  // OLD vs NEW PATIENTS
  // =========================

  let oldPatients = 0;
  let newPatients = 0;

  displayData.forEach(
    (currentCase) => {

      const previousVisit =
        allCases.some(
          (item) =>
            item.patientId ===
              currentCase.patientId &&
            item.dateOfVisit <
              currentCase.dateOfVisit
        );

      if (previousVisit) {
        oldPatients++;
      } else {
        newPatients++;
      }
    }
  );

  return (
    <div className="layout">

      <DoctorSidebar />

      <div className="dashboard">

        <h2 className="dashboard-overview">
          My Performance
        </h2>

        {/* SEARCH */}

        <div className="search-container">

          <input
            type="date"
            value={fromDate}
            onChange={(e) =>
              setFromDate(
                e.target.value
              )
            }
          />

          <input
            type="date"
            value={toDate}
            onChange={(e) =>
              setToDate(
                e.target.value
              )
            }
          />

          <button
            onClick={handleSearch}
          >
            Search
          </button>

        </div>

        {/* TILES */}

        <div className="tile-container">

          <div className="tile">
            <h4>Total Cases</h4>
            <p>{totalCases}</p>
          </div>

          <div className="tile">
            <h4>Patients</h4>
            <p>{uniquePatients}</p>
          </div>

          <div className="tile">
            <h4>Approved</h4>
            <p>{approved}</p>
          </div>

          <div className="tile">
            <h4>Redo</h4>
            <p>{redo}</p>
          </div>

        </div>

        {/* GRAPH */}

        {/* PIE CHARTS */}

<div className="graph-container">

  <OldNewPatientsPieChart
    oldPatients={oldPatients}
    newPatients={newPatients}
  />

  <ApprovedRedoPieChart
    approved={approved}
    redo={redo}
  />

</div>

      </div>

    </div>
  );
}

export default MyPerformance;