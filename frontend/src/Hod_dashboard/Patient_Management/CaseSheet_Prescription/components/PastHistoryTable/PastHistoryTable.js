import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './PastHistoryTable.css';

const PastHistoryTable = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const patientId = params.get('id');

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      if (!patientId) {
        setRows([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setLoadError('');

      try {
        const res = await fetch(`http://localhost:3001/patients/${patientId}`);
        if (!res.ok) throw new Error(`Failed to fetch patient ${patientId}`);

        const patient = await res.json();

        const history = Array.isArray(patient?.caseHistory) ? patient.caseHistory : [];
        const normalized = history.map((item, index) => ({
          id: item.id ?? index + 1,
          date: item.visitDate || item.date || '',
          doctor: item.doctor || '',
          complaint: item.chiefComplaint || item.complaint || '',
          treatment: item.treatment || '',
          prescription: item.prescriptionUrl || item.prescription || '',
          caseSheet: item.caseSheetUrl || item.caseSheet || '',
        }));

        if (!isMounted) return;
        setRows(normalized);
      } catch (error) {
        console.error('Failed to load case history:', error);
        if (!isMounted) return;
        setRows([]);
        setLoadError('Unable to load case history. Please try again.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, [patientId]);

  if (loading) return <div className="past-history-empty">Loading case history...</div>;
  if (loadError) return <div className="past-history-empty">{loadError}</div>;
  if (!rows.length) return <div className="past-history-empty">No previous case sheets found for this patient.</div>;

  return (
    <div className="past-history-table-wrapper">
      <div className="past-history-table-scroll">
        <table className="past-history-table">
          <thead>
            <tr>
              <th>S.N</th>
              <th>Date of Visit</th>
              <th>Doctor Name</th>
              <th>Complaint</th>
              <th>Treatment</th>
              <th>Case Sheet</th>
              <th>Prescription</th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id || index}>
                <td>{index + 1}</td>
                <td>{row.date || '-'}</td>
                <td>{row.doctor || '-'}</td>
                <td>{row.complaint || '-'}</td>
                <td>{row.treatment || '-'}</td>

                <td>
                  {row.caseSheet ? (
                    <a
                      href={row.caseSheet}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="past-history-link"
                    >
                      Open
                    </a>
                  ) : (
                    '-'
                  )}
                </td>

                <td>
                  {row.prescription ? (
                    <a
                      href={row.prescription}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="past-history-link"
                    >
                      View
                    </a>
                  ) : (
                    '-'
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PastHistoryTable;