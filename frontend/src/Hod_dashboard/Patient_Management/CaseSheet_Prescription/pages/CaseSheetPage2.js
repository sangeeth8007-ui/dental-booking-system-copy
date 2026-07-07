import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header/Header';
import AllergyAlert from '../components/AllergyAlert/AllergyAlert';

import DentalHistory from '../components/DentalHistory/DentalHistory';
import HabitsSection from '../components/HabitsSection/HabitsSection';
import ClinicalExamination from '../components/ClinicalExamination/ClinicalExamination';
import IntraoralFindings from '../components/IntraoralFindings/IntraoralFindings';
import PeriodontalStatus from '../components/PeriodontalStatus/PeriodontalStatus';
import OcclusionSection from '../components/OcclusionSection/OcclusionSection';
import OtherFindings from '../components/OtherFindings/OtherFindings';
import ProvisionalDiagnosis from '../components/ProvisionalDiagnosis/ProvisionalDiagnosis';
import { patientManagementPath } from '../../routes';

const CASESHEET_URL = 'http://localhost:3003/CaseSheet';

const initialPage2Data = {
  dentalHistory: '',
  habits: '',
  clinicalExamination: { softTissue: '', hardTissue: '', tmj: '' },
  intraoralFindings: { selectedTeeth: [], toothNotes: {} },
  periodontalStatus: '',
  occlusion: '',
  otherFindings: { findings: '', xrayFileName: '' },
  provisionalDiagnosis: '',
};

const CaseSheetPage2 = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [patientId, setPatientId] = useState(null);
  const [baseFormData, setBaseFormData] = useState(null);
  const [page2Data, setPage2Data] = useState(initialPage2Data);

  const isHydratingRef = useRef(true);
  const hasUserEditedRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const stateFormData = location.state?.formData;

    if (stateFormData) {
      setBaseFormData(stateFormData);
      setPatientId(stateFormData?.id || stateFormData?.patientInfo?.patientId || null);

      setPage2Data((prev) => ({
        ...prev,
        ...(stateFormData.page2Data || {}),
        clinicalExamination: {
          ...prev.clinicalExamination,
          ...(stateFormData?.page2Data?.clinicalExamination || {}),
        },
        intraoralFindings: {
          ...prev.intraoralFindings,
          ...(stateFormData?.page2Data?.intraoralFindings || {}),
        },
        otherFindings: {
          ...prev.otherFindings,
          ...(stateFormData?.page2Data?.otherFindings || {}),
        },
      }));

      isHydratingRef.current = false;
      return;
    }

    const params = new URLSearchParams(location.search);
    const idFromURL = params.get('id');
    if (!idFromURL) {
      isHydratingRef.current = false;
      return;
    }

    const fetchPatient = async () => {
      try {
        const [patientRes, caseSheetRes] = await Promise.all([
          fetch(`http://localhost:3001/patients_details/${idFromURL}`),
          fetch(`${CASESHEET_URL}/${idFromURL}`),
        ]);
        if (!patientRes.ok) throw new Error('Failed to load patient for Page2');

        const patient = await patientRes.json();
        const caseSheet = caseSheetRes.ok ? await caseSheetRes.json() : null;
        const mergedData = {
          ...(caseSheet || {}),
          id: patient?.id || idFromURL,
          patientRefId: String(patient?.id || idFromURL),
        };

        setBaseFormData(mergedData);
        setPatientId(patient?.id || idFromURL);

        setPage2Data((prev) => ({
          ...prev,
          ...(caseSheet?.page2Data || {}),
          clinicalExamination: {
            ...prev.clinicalExamination,
            ...(caseSheet?.page2Data?.clinicalExamination || {}),
          },
          intraoralFindings: {
            ...prev.intraoralFindings,
            ...(caseSheet?.page2Data?.intraoralFindings || {}),
          },
          otherFindings: {
            ...prev.otherFindings,
            ...(caseSheet?.page2Data?.otherFindings || {}),
          },
        }));
      } catch (e) {
        console.error(e);
        alert('Unable to load Page 2 data.');
      } finally {
        isHydratingRef.current = false;
      }
    };

    fetchPatient();
  }, [location.state, location.search]);

  const updateField = (field, value) => {
    hasUserEditedRef.current = true;
    setPage2Data((prev) => ({ ...prev, [field]: value }));
  };

  const updateClinical = (field, value) => {
    hasUserEditedRef.current = true;
    setPage2Data((prev) => ({
      ...prev,
      clinicalExamination: { ...prev.clinicalExamination, [field]: value },
    }));
  };

  const updateIntraoral = (field, value) => {
    hasUserEditedRef.current = true;
    setPage2Data((prev) => ({
      ...prev,
      intraoralFindings: { ...prev.intraoralFindings, [field]: value },
    }));
  };

  const updateOtherFindings = (field, value) => {
    hasUserEditedRef.current = true;
    setPage2Data((prev) => ({
      ...prev,
      otherFindings: { ...prev.otherFindings, [field]: value },
    }));
  };

  const persistPage2 = async () => {
    if (!patientId) throw new Error('Patient ID missing');

    const payload = {
      ...(baseFormData || {}),
      id: String(patientId),
      patientRefId: String(patientId),
      page2Data,
    };

    let res = await fetch(`${CASESHEET_URL}/${patientId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      res = await fetch(CASESHEET_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    if (!res.ok) throw new Error('Failed to save Page 2');

    const saved = await res.json();
    setBaseFormData(saved);
    return saved;
  };

  // Autosave (700ms debounce)
  useEffect(() => {
    if (isHydratingRef.current) return;
    if (!hasUserEditedRef.current) return;
    if (!patientId) return;

    const timer = setTimeout(async () => {
      try {
        await persistPage2();
      } catch (e) {
        console.error('Page 2 autosave failed:', e);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [page2Data, patientId]);

  const handleSaveAndNext = async () => {
    if (!patientId) {
      alert('Patient ID missing. Please open Case Sheet from Patient Table.');
      return;
    }

    try {
      const payload = await persistPage2();
      navigate(`${patientManagementPath('casesheet/page3')}?id=${patientId}`, {
        state: { formData: payload },
      });
    } catch (e) {
      console.error(e);
      alert('Failed to save Page 2. Please try again.');
    }
  };

  const handlePrevious = () => {
    if (patientId) navigate(`${patientManagementPath('casesheet')}?id=${patientId}`);
    else navigate(patientManagementPath('casesheet'));
  };

  return (
    <div className="case-sheet-container">
      <Header />
      <AllergyAlert allergy={baseFormData?.allergy} />

      <DentalHistory data={page2Data.dentalHistory} onChange={(val) => updateField('dentalHistory', val)} />
      <HabitsSection data={page2Data.habits} onChange={(val) => updateField('habits', val)} />
      <ClinicalExamination data={page2Data.clinicalExamination} onChange={updateClinical} />
      <IntraoralFindings data={page2Data.intraoralFindings} onChange={updateIntraoral} />
      <PeriodontalStatus data={page2Data.periodontalStatus} onChange={(val) => updateField('periodontalStatus', val)} />
      <OcclusionSection data={page2Data.occlusion} onChange={(val) => updateField('occlusion', val)} />
      <OtherFindings data={page2Data.otherFindings} onChange={updateOtherFindings} />
      <ProvisionalDiagnosis data={page2Data.provisionalDiagnosis} onChange={(val) => updateField('provisionalDiagnosis', val)} />

      <div className="page-nav-group">
        <div className="form-buttons">
          <button type="button" className="nav-btn prev-btn" onClick={handlePrevious}>
            Previous Page
          </button>
          <button type="button" className="nav-btn next-btn" onClick={handleSaveAndNext}>
            Save & Next Page
          </button>
        </div>
      </div>
    </div>
  );
};

export default CaseSheetPage2;
