import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientManagementPath } from './routes';

function PatientTable() {
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      setLoadError('');

      try {
        const [patientsRes, appointmentsRes] = await Promise.all([
          fetch('http://localhost:3001/patients_details'),
          fetch('http://localhost:3001/appointments'),
        ]);

        if (!patientsRes.ok) throw new Error('Failed to fetch patients');
        if (!appointmentsRes.ok) throw new Error('Failed to fetch appointments');

        const [patientsData, appointmentsData] = await Promise.all([
          patientsRes.json(),
          appointmentsRes.json(),
        ]);

        if (!isMounted) return;

        setPatients(Array.isArray(patientsData) ? patientsData : []);
        setAppointments(Array.isArray(appointmentsData) ? appointmentsData : []);
      } catch (error) {
        console.error('Failed to load patient table data:', error);
        if (!isMounted) return;
        setPatients([]);
        setAppointments([]);
        setLoadError('Unable to load patients. Please try again.');
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const appointmentsByPatientId = useMemo(() => {
    const map = new Map();
    appointments.forEach((a) => {
      map.set(String(a.patientId), a);
    });
    return map;
  }, [appointments]);

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();

    return patients.filter((p) => {
      const firstName = String(p.firstName || '').toLowerCase();
      const lastName = String(p.lastName || '').toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim();

      const phone = String(p.phone || '');
      const patientId = String(p.id ?? '');

      return fullName.includes(q) || phone.includes(q) || patientId.includes(q);
    });
  }, [patients, search]);

  const sortedPatients = useMemo(() => {
    return [...filteredPatients].sort((a, b) => {
      const apptA = appointmentsByPatientId.get(String(a.id));
      const apptB = appointmentsByPatientId.get(String(b.id));

      const statusA = apptA?.status || '';
      const statusB = apptB?.status || '';

      if (statusA === 'Completed' && statusB !== 'Completed') return 1;
      if (statusA !== 'Completed' && statusB === 'Completed') return -1;

      return String(a.id).localeCompare(String(b.id), undefined, { numeric: true });
    });
  }, [filteredPatients, appointmentsByPatientId]);

  const openCaseSheet = (patientId) => {
    navigate(`${patientManagementPath('casesheet')}?id=${patientId}`);
  };

  return (
    <div className="patient-table-wrapper">
      <input
        className="search"
        type="text"
        placeholder="Search Patient (ID / Name / Phone)"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        aria-label="Search patients by id name or phone"
      />

      {loading ? (
        <div className="table-message">Loading patients...</div>
      ) : loadError ? (
        <div className="table-message table-error">{loadError}</div>
      ) : sortedPatients.length === 0 ? (
        <div className="table-message">No patients found.</div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Phone</th>
              <th>Chief Complaint</th>
              <th>Time Slot</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {sortedPatients.map((p, index) => {
              const appt = appointmentsByPatientId.get(String(p.id));

              return (
                <tr key={p.id}>
                  <td>{index + 1}</td>

                  <td
                    className="patient-id"
                    onClick={() => openCaseSheet(p.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openCaseSheet(p.id);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    title="Open Case Sheet"
                  >
                    {p.id}
                  </td>

                  <td>
                    {p.firstName} {p.lastName}
                  </td>

                  <td>{p.phone || '-'}</td>

                  <td>{Array.isArray(appt?.complaints) ? appt.complaints.join(', ') : '-'}</td>

                  <td>{appt?.slot || '-'}</td>

                  <td className={appt?.status ? appt.status.toLowerCase().replace(/ /g, '-') : ''}>
                    {appt?.status || 'No Appointment'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default PatientTable;
