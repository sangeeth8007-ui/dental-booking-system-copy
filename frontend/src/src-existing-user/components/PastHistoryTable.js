import React, { useEffect, useState } from "react";
import "./PastHistoryTable.css";

const PastHistoryTable = ({ onOpenPrescription }) => {
  const [apiData, setApiData] = useState([]);

  useEffect(() => {
    fetch("http://localhost:3001/history")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setApiData(data);
        } else {
          setApiData([]);
        }
      })
      .catch((err) => {
        console.log(err);
        setApiData([]);
      });
  }, []);

  const pastHistoryData = [
    {
      id: 1,
      date: "12-04-2026",
      doctor: "Dr. Joel",
      complaint: "Tooth pain",
      treatment: "Root canal",
      prescriptionId: "1",   // important
      patientId: "1",        // important
      caseSheet: "https://example.com/casesheet.pdf",
    },
  ];

  const finalData = [...pastHistoryData, ...apiData];

  return (
    <div className="past-history-table-wrapper">
      <div className="past-history-table-scroll">
        <table className="past-history-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Date of Visit</th>
              <th>Doctor Name</th>
              <th>Complaint</th>
              <th>Treatment Done</th>
              <th>Prescription</th>
              <th>Summary</th>
            </tr>
          </thead>

          <tbody>
            {finalData.length > 0 ? (
              finalData.map((row, index) => (
                <tr key={row.id || index}>
                  <td>{index + 1}</td>
                  <td>{row.date}</td>
                  <td>{row.doctor}</td>
                  <td>{row.complaint}</td>
                  <td>{row.treatment}</td>

                  <td>
                    <button
                      type="button"
                      className="past-history-link-btn"
                      onClick={() =>
                        onOpenPrescription?.({
                          prescriptionId: row.prescriptionId,
                          patientId: row.patientId,
                        })
                      }
                    >
                      View PDF
                    </button>
                  </td>

                  <td>
                    {row.caseSheet ? (
                      <a
                        href={row.caseSheet}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="past-history-link"
                      >
                        View PDF
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "20px" }}>
                  No past history available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PastHistoryTable;