import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

import Header from '../components/Header/Header';
import AllergyAlert from '../components/AllergyAlert/AllergyAlert';
import PatientInfo from '../components/PatientInfo/PatientInfo';
import VitalSigns from '../components/VitalSigns/VitalSigns';
import PainScale from '../components/PainScale/PainScale';
import ConsultationInfo from '../components/ConsultationInfo/ConsultationInfo';
import AllergySection from '../components/AllergySection/AllergySection';
import PresentComplaints from '../components/PresentComplaints/PresentComplaints';
import PersonalHistory from '../components/PersonalHistory/PersonalHistory';
import NutritionalStatus from '../components/NutritionalStatus/NutritionalStatus';
import ConsentEvidence from '../components/ConsentEvidence/ConsentEvidence';
import PastHistory from '../components/PastHistory/PastHistory';
import MenstrualHistory from '../components/MenstrualHistory/MenstrualHistory';
import { patientManagementPath } from '../../routes';

const CASESHEET_URL = 'http://localhost:3003/CaseSheet';

const initialFormData = {
  id: null,
  patientInfo: {
    patientId: '',
    fullName: '',
    dob: '',
    age: '',
    gender: '',
    mobile: '',
    email: '',
    address: '',
    typeOfCase: '',
    referredIn: false,
    referredInDetails: '',
    autoFilled: false,
  },
  vitals: {
    height: '',
    weight: '',
    bmi: '',
    spo2: '',
    pulse: '',
    bloodPressure: '',
    temperature: '',
    respiratoryRate: '',
  },
  painScore: '',
  consultation: {
    date: '',
    time: '',
    doctor: 'Dr. Tarun Goyal',
  },
  allergy: {
    hasAllergy: '',
    details: '',
  },
  presentComplaints: '',
  personalHistory: [],
  otherHabit: '',
  nutritionalStatus: '',
  pastHistory: {
    diseases: {
      HTN: false,
      CAD: false,
      DM: false,
      COPD: false,
      APD: false,
      'Seizure Disorder': false,
      CKD: false,
      'Thyroid Disorder': false,
      Others: false,
    },
    hasPreviousHospitalization: '',
    hospitalizations: [],
    hasPreviousSurgery: '',
    surgeries: [],
    otherDisease: '',
  },
  menstrualHistory: {
    type: '',
    lmpDate: '',
  },
  consentEvidence: {
    signedConsentFile: null,
    signedConsentFileName: '',
    videoConsentRecorded: false,
  },
};

function CaseSheet() {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [hasCaseHistory, setHasCaseHistory] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const isHydratingRef = useRef(true);
  const hasUserEditedRef = useRef(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idFromURL = params.get('id');

    if (!idFromURL) {
      setHasCaseHistory(false);
      isHydratingRef.current = false;
      return;
    }

    const fetchPatient = async () => {
      try {
        const [patientRes, caseSheetRes] = await Promise.all([
          fetch(`http://localhost:3001/patients_details/${idFromURL}`),
          fetch(`${CASESHEET_URL}/${idFromURL}`),
        ]);
        if (!patientRes.ok) throw new Error(`Failed to fetch patient ${idFromURL}`);

        const patient = await patientRes.json();
        const caseSheet = caseSheetRes.ok ? await caseSheetRes.json() : null;

        const historyExists =
          (Array.isArray(caseSheet?.caseHistory) && caseSheet.caseHistory.length > 0) ||
          Boolean(caseSheet);

        setHasCaseHistory(historyExists);

        setFormData({
          ...initialFormData,
          ...(caseSheet || {}),
          id: patient?.id ?? idFromURL ?? null,
          patientInfo: {
            ...initialFormData.patientInfo,
            ...(caseSheet?.patientInfo || {}),
            patientId: caseSheet?.patientInfo?.patientId || String(patient?.id || idFromURL),
            fullName:
              caseSheet?.patientInfo?.fullName ||
              `${patient?.firstName || ''} ${patient?.lastName || ''}`.trim(),
            dob: caseSheet?.patientInfo?.dob || patient?.dob || '',
            gender: caseSheet?.patientInfo?.gender || patient?.gender || '',
            mobile: caseSheet?.patientInfo?.mobile || patient?.phone || '',
            email: caseSheet?.patientInfo?.email || patient?.email || '',
            address:
              caseSheet?.patientInfo?.address ||
              [
                patient?.address?.doorNo,
                patient?.address?.street,
                patient?.address?.city,
                patient?.address?.state,
                patient?.address?.postalCode,
                patient?.address?.country,
              ]
                .filter(Boolean)
                .join(', '),
            typeOfCase: caseSheet?.patientInfo?.typeOfCase || '',
            referredIn: Boolean(caseSheet?.patientInfo?.referredIn),
            referredInDetails: caseSheet?.patientInfo?.referredInDetails || '',
          },
          vitals: { ...initialFormData.vitals, ...(caseSheet?.vitals || {}) },
          consultation: { ...initialFormData.consultation, ...(caseSheet?.consultation || {}) },
          allergy: { ...initialFormData.allergy, ...(caseSheet?.allergy || {}) },
          presentComplaints: caseSheet?.presentComplaints || '',
          personalHistory: Array.isArray(caseSheet?.personalHistory) ? caseSheet.personalHistory : [],
          otherHabit: caseSheet?.otherHabit || '',
          nutritionalStatus: caseSheet?.nutritionalStatus || '',
          pastHistory: {
            ...initialFormData.pastHistory,
            ...(caseSheet?.pastHistory || {}),
            diseases: {
              ...initialFormData.pastHistory.diseases,
              ...(caseSheet?.pastHistory?.diseases || {}),
            },
          },
          menstrualHistory: {
            ...initialFormData.menstrualHistory,
            ...(caseSheet?.menstrualHistory || {}),
          },
          consentEvidence: {
            ...initialFormData.consentEvidence,
            ...(caseSheet?.consentEvidence || {}),
          },
          page2Data: caseSheet?.page2Data,
          page3Data: caseSheet?.page3Data,
        });
      } catch (error) {
        console.error(error);
        alert('Unable to load patient data. Please try again.');
      } finally {
        isHydratingRef.current = false;
      }
    };

    fetchPatient();
  }, [location.search]);

  const updatePatientInfo = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      patientInfo: { ...prev.patientInfo, [field]: value },
    }));
  };

  const updateVitals = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => {
      const newVitals = { ...prev.vitals, [field]: value };

      if (field === 'height' || field === 'weight') {
        const h = parseFloat(field === 'height' ? value : newVitals.height);
        const w = parseFloat(field === 'weight' ? value : newVitals.weight);

        if (h > 0 && w > 0) {
          const heightInMeters = h / 100;
          newVitals.bmi = (w / (heightInMeters * heightInMeters)).toFixed(2);
        } else {
          newVitals.bmi = '';
        }
      }

      return { ...prev, vitals: newVitals };
    });
  };

  const updatePainScore = (value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({ ...prev, painScore: value }));
  };

  const updateConsultation = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      consultation: { ...prev.consultation, [field]: value },
    }));
  };

  const updateAllergy = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      allergy: { ...prev.allergy, [field]: value },
    }));
  };

  const updatePresentComplaints = (value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({ ...prev, presentComplaints: value }));
  };

  const updatePersonalHistory = (list) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({ ...prev, personalHistory: list }));
  };

  const updateOtherHabit = (value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({ ...prev, otherHabit: value }));
  };

  const updateNutritionalStatus = (value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({ ...prev, nutritionalStatus: value }));
  };

  const updatePastHistoryDiseases = (disease, checked) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      pastHistory: {
        ...prev.pastHistory,
        diseases: { ...prev.pastHistory.diseases, [disease]: checked },
      },
    }));
  };

  const updatePastHistoryField = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      pastHistory: { ...prev.pastHistory, [field]: value },
    }));
  };

  const updateOtherDisease = (value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      pastHistory: { ...prev.pastHistory, otherDisease: value },
    }));
  };

  const updateHospitalizations = (list) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      pastHistory: { ...prev.pastHistory, hospitalizations: list },
    }));
  };

  const updateSurgeries = (list) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      pastHistory: { ...prev.pastHistory, surgeries: list },
    }));
  };

  const updateMenstrualHistory = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      menstrualHistory: { ...prev.menstrualHistory, [field]: value },
    }));
  };

  const updateConsentEvidence = (field, value) => {
    hasUserEditedRef.current = true;
    setFormData((prev) => ({
      ...prev,
      consentEvidence: { ...prev.consentEvidence, [field]: value },
    }));
  };

  const validate = () => {
    const newErrors = {};
    const { patientInfo, vitals } = formData;

    if (!patientInfo.patientId.trim()) newErrors.patientId = 'Patient ID is required.';
    if (!vitals.height) newErrors.height = 'Height is required.';
    if (!vitals.weight) newErrors.weight = 'Weight is required.';
    if (!vitals.spo2) newErrors.spo2 = 'SpO2 is required.';
    if (!vitals.pulse) newErrors.pulse = 'Pulse is required.';
    if (!vitals.bloodPressure.trim()) newErrors.bloodPressure = 'Blood Pressure is required.';
    if (!formData.allergy.hasAllergy) newErrors.allergy = 'Allergy history is required.';
    if (formData.allergy.hasAllergy === 'Yes' && !formData.allergy.details.trim()) {
      newErrors.allergyDetails = 'Please describe the allergy.';
    }
    if (!formData?.consentEvidence?.signedConsentFileName?.trim()) {
      newErrors.signedConsentFile = 'Signed consent PDF is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const persistCaseSheet = async () => {
    const patientId = String(formData?.id || formData?.patientInfo?.patientId || '').trim();
    if (!patientId) throw new Error('Patient ID missing');

    const payload = {
      ...formData,
      id: patientId,
      patientRefId: patientId,
      isCompleted: false,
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

    if (!res.ok) throw new Error('Failed to save case sheet');

    const saved = await res.json();
    setFormData((prev) => ({ ...prev, ...saved, id: patientId }));
    return saved;
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!validate()) {
      alert('Fix errors first.');
      return;
    }

    try {
      await persistCaseSheet();
      alert('Page 1 saved successfully!');
    } catch (error) {
      console.error(error);
      alert('Failed to save Page 1. Please try again.');
    }
  };

  // Autosave (700ms debounce) for existing patient only
  useEffect(() => {
    if (isHydratingRef.current) return;
    if (!hasUserEditedRef.current) return;
    if (!formData?.id) return; // avoid POST auto-creation while typing

    const timer = setTimeout(async () => {
      try {
        await persistCaseSheet();
      } catch (err) {
        console.error('Autosave failed:', err);
      }
    }, 700);

    return () => clearTimeout(timer);
  }, [formData]);

  const handleCaseHistory = () => {
    const params = new URLSearchParams(location.search);
    const idFromURL = params.get('id');
    const patientId = formData?.id || formData?.patientInfo?.patientId || idFromURL;

    if (!patientId) {
      alert('Patient ID not found.');
      return;
    }

    navigate(`${patientManagementPath('past-history')}?id=${patientId}`);
  };

  const handleNext = () => {
    navigate(patientManagementPath('casesheet/page2'), { state: { formData } });
  };

  return (
    <div className="case-sheet-container">
      <form onSubmit={handleSave}>
        <Header />
        <AllergyAlert allergy={formData.allergy} />

        <PatientInfo data={formData.patientInfo} onChange={updatePatientInfo} errors={errors} />
        <VitalSigns data={formData.vitals} onChange={updateVitals} errors={errors} />
        <PainScale data={formData.painScore} onChange={updatePainScore} />
        <ConsultationInfo data={formData.consultation} onChange={updateConsultation} />
        <AllergySection data={formData.allergy} onChange={updateAllergy} />
        <PresentComplaints data={formData.presentComplaints} onChange={updatePresentComplaints} />

        <PastHistory
          diseases={formData.pastHistory.diseases}
          otherDisease={formData.pastHistory.otherDisease}
          onDiseaseChange={updatePastHistoryDiseases}
          onOtherDiseaseChange={updateOtherDisease}
          hasPreviousHospitalization={formData.pastHistory.hasPreviousHospitalization}
          hasPreviousSurgery={formData.pastHistory.hasPreviousSurgery}
          hospitalizations={formData.pastHistory.hospitalizations}
          surgeries={formData.pastHistory.surgeries}
          onHospitalizationChange={updateHospitalizations}
          onSurgeryChange={updateSurgeries}
          onFieldChange={updatePastHistoryField}
        />

        {formData.patientInfo.gender === 'Female' && (
          <MenstrualHistory data={formData.menstrualHistory} onChange={updateMenstrualHistory} />
        )}

        <PersonalHistory
          data={formData.personalHistory}
          otherHabit={formData.otherHabit}
          onChange={updatePersonalHistory}
          onOtherHabitChange={updateOtherHabit}
        />

        <NutritionalStatus data={formData.nutritionalStatus} onChange={updateNutritionalStatus} />

        <ConsentEvidence
          data={formData.consentEvidence}
          onChange={updateConsentEvidence}
          error={errors.signedConsentFile}
        />

        <div className="form-submit-wrapper no-print">
          <div className="form-buttons">
            <button type="submit" className="nav-btn save-btn">
              Save
            </button>

            {hasCaseHistory && (
              <button type="button" className="nav-btn history-btn" onClick={handleCaseHistory}>
                Case History
              </button>
            )}

            <button type="button" className="nav-btn next-btn" onClick={handleNext}>
              Next
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CaseSheet;
