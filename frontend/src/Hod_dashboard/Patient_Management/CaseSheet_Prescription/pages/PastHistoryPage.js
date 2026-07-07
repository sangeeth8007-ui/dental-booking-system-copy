import React from 'react';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header/Header';
import PastHistoryTable from '../components/PastHistoryTable/PastHistoryTable';
import { patientManagementPath } from '../../routes';

const PastHistoryPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const params = new URLSearchParams(location.search);
  const patientId = params.get('id');

  const handlePrevious = () => {
    if (patientId) navigate(`${patientManagementPath('casesheet')}?id=${patientId}`);
    else navigate(patientManagementPath('casesheet'));
  };

  return (
    <div className="case-sheet-container">
      <Header />

      <div className="section">
        <h2 className="section-title">Case History</h2>
        <PastHistoryTable />
      </div>

      <div className="page-nav-group">
        <div className="form-buttons">
          <button type="button" className="nav-btn prev-btn" onClick={handlePrevious}>
            Previous Page
          </button>
        </div>
      </div>
    </div>
  );
};

export default PastHistoryPage;
