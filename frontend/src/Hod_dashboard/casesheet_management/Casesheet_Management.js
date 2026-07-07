import React, { useEffect, useState } from 'react';
import "./Casesheet_Management.css";
import Sidebar from '../components/Sidebar';

const Casesheet_Management = () => {
	const [rows, setRows] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [selectedRedo, setSelectedRedo] = useState(null);
	const [redoReason, setRedoReason] = useState('');

	useEffect(() => {
		// Adjust the URL if your json-server runs on a different port or host
		const url = 'http://localhost:3001/casesheets';

		let cancelled = false;

		async function fetchData() {
			try {
				setLoading(true);
				const res = await fetch(url);
				if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
				const data = await res.json();
				
				// Initialize status field for all records if not present
				const initialized = Array.isArray(data)
					? data.map(item => ({
						...item,
						status: item.status || 'Pending' // Default to Pending
					}))
					: data;
				
				if (!cancelled) setRows(initialized);
			} catch (err) {
				if (!cancelled) setError(err.message || 'Unknown error');
			} finally {
				if (!cancelled) setLoading(false);
			}
		}

		fetchData();

		return () => {
			cancelled = true;
		};
	}, []);

	const handleCaseSheetClick = (caseSheetId) => {
		// replace with navigation or modal open
		alert(`Open Case Sheet: ${caseSheetId}`);
	};

	const handlePrescriptionClick = (prescriptionId) => {
		// replace with navigation or modal open
		alert(`Open Prescription: ${prescriptionId}`);
	};

	const handleStatusChange = async (row, newStatus) => {
		if (newStatus === 'Approve') {
			// Direct approve - update status to Approved
			await updateStatus(row, 'Approved', null);
		} else if (newStatus === 'Redo') {
			// Open redo modal
			setSelectedRedo(row);
			setRedoReason('');
		}
	};

	const updateStatus = async (row, status, reason) => {
		const id = row.id;
		const url = `http://localhost:3001/casesheets/${id}`;
		
		try {
			// Fetch current record to avoid data loss
			const getRes = await fetch(url);
			if (!getRes.ok) throw new Error(`Failed to fetch current record: ${getRes.status}`);
			const current = await getRes.json();

			// Build updated object
			const updatedObj = {
				...current,
				status: status
			};

			// Add redo reason if provided
			if (reason) {
				updatedObj.redoReason = reason;
			}

			// Use PUT to replace the resource
			const putRes = await fetch(url, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(updatedObj)
			});
			if (!putRes.ok) throw new Error(`Failed to save updated record: ${putRes.status}`);
			const saved = await putRes.json();

			// Update local rows - keep row in same position, do not reorder
			setRows((prev) => {
				return prev.map(r => (r.id === id ? { ...r, ...saved } : r));
			});

			// Show feedback
			if (status === 'Approved') {
				alert(`Case sheet approved for ${row.patientName} (${row.patientId})`);
			} else if (status === 'Redo Requested') {
				alert(`Redo request submitted for ${row.patientName} (${row.patientId})`);
			}
		} catch (err) {
			console.error(err);
			alert('Error updating status: ' + (err.message || err));
		}
	};

	const submitRedo = async () => {
		if (!selectedRedo || !redoReason.trim()) {
			alert('Please enter a redo reason');
			return;
		}

		await updateStatus(selectedRedo, 'Redo Requested', redoReason);
		
		// Close modal
		setSelectedRedo(null);
		setRedoReason('');
	};

	const cancelRedo = () => {
		setSelectedRedo(null);
		setRedoReason('');
	};

	const getStatusBadgeClass = (status) => {
		switch (status) {
			case 'Pending':
				return 'status-badge status-badge-pending';
			case 'Approved':
				return 'status-badge status-badge-approved';
			case 'Redo Requested':
				return 'status-badge status-badge-redo';
			default:
				return 'status-badge status-badge-pending';
		}
	};

	if (loading) return <div>Loading casesheets...</div>;
	if (error) return <div style={{ color: 'red' }}>Error: {error}</div>;

	return (
		<div className='layout'>
			<Sidebar />
			<div className="casesheet-management">
				<h2>Case Sheet Management</h2>

				<div className="table-container">
					<table className="casesheet-table">
						<thead>
							<tr>
								<th>S.No</th>
								<th>Doctor Name</th>
								<th>Patient ID</th>
								<th>Patient Name</th>
								<th>Date of Visit</th>
								<th>Chief Complaint</th>
								<th>Treatment Plan</th>
								<th>Case Sheet</th>
								<th>Prescription</th>
								<th>Status</th>
							</tr>
						</thead>
						<tbody>
							{rows && rows.length ? rows.map((row) => (
								<tr key={row.caseSheetId || row.sno}>
									<td className="cell-sno">{row.sno}</td>
									<td className="cell-doctor">{row.doctorName}</td>
									<td className="cell-patient-id">{row.patientId}</td>
									<td className="cell-patient-name">{row.patientName}</td>
									<td className="cell-date">{row.dateOfVisit}</td>
									<td className="cell-complaint">{row.chiefComplaint}</td>
									<td className="cell-treatment">{row.treatmentPlan}</td>
									<td className="cell-action">
										<button className="view-button" type="button" onClick={() => handleCaseSheetClick(row.caseSheetId)}>
											View
										</button>
									</td>
									<td className="cell-action">
										<button className="view-button" type="button" onClick={() => handlePrescriptionClick(row.prescriptionId)}>
											View
										</button>
									</td>
									<td className="cell-status">
										{row.status === 'Pending' ? (
											<select
												className="status-dropdown"
												defaultValue=""
												onChange={(e) => handleStatusChange(row, e.target.value)}
											>
												<option value="">Pending</option>
												<option value="Approve">Approve</option>
												<option value="Redo">Redo Request</option>
											</select>
										) : (
											<span className={getStatusBadgeClass(row.status)}>
												{row.status}
											</span>
										)}
									</td>
								</tr>
							)) : (
								<tr>
									<td colSpan={10} className="no-records">No records found.</td>
								</tr>
							)}
						</tbody>
					</table>
				</div>

				{selectedRedo && (
					<div className="redo-modal-backdrop">
						<div className="redo-modal">
							<h3>Redo Request</h3>
							<p>Please provide a reason for requesting redo:</p>
							<textarea 
								value={redoReason}
								onChange={(e) => setRedoReason(e.target.value)}
								rows={6}
								placeholder="Enter the reason for redo request..."
								autoFocus
							/>
							<div className="modal-actions">
								<button className="btn btn-cancel" onClick={cancelRedo}>Cancel</button>
								<button className="btn btn-submit" onClick={submitRedo} disabled={!redoReason.trim()}>Submit</button>
							</div>
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
export default Casesheet_Management;