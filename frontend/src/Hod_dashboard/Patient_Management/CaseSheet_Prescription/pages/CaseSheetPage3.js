import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Header from '../components/Header/Header';
import AllergyAlert from '../components/AllergyAlert/AllergyAlert';
import InvestigationsSection from '../components/InvestigationsSection/InvestigationsSection';
import FinalDiagnosis from '../components/FinalDiagnosis/FinalDiagnosis';
import ProblemList from '../components/ProblemList/ProblemList';
import TreatmentPlan from '../components/TreatmentPlan/TreatmentPlan';
import BeforeAfterImages from '../components/BeforeAfterImages/BeforeAfterImages';
import DoctorSignature from '../components/DoctorSignature/DoctorSignature';
import { patientManagementPath } from '../../routes';

const CASESHEET_URL = 'http://localhost:3003/CaseSheet';

const initialPage3Data = {
  investigations: '',
  finalDiagnosis: '',
  problemList: '',
  treatmentPlan: '',
  doctorSignature: '',
  images: { before: null, after: null }, // store only filenames/null
  nextVisitDate: '',

  
  referredOut: false,
  referralDetails: '',
};

const CaseSheetPage3 = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [patientId, setPatientId] = useState(null);
  const [baseFormData, setBaseFormData] = useState(null);
  const [page3Data, setPage3Data] = useState(initialPage3Data);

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

      setPage3Data((prev) => ({
        ...prev,
        ...(stateFormData.page3Data || {}),
        problemList:
          typeof stateFormData?.page3Data?.problemList === 'string'
            ? stateFormData.page3Data.problemList
            : '',
        images: {
          ...prev.images,
          ...(stateFormData?.page3Data?.images || {}),
        },
        referredOut: Boolean(stateFormData?.page3Data?.referredOut),
        referralDetails: stateFormData?.page3Data?.referralDetails || '',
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
        if (!patientRes.ok) throw new Error('Failed to load patient for Page 3');

        const patient = await patientRes.json();
        const caseSheet = caseSheetRes.ok ? await caseSheetRes.json() : null;
        const mergedData = {
          ...(caseSheet || {}),
          id: patient?.id || idFromURL,
          patientRefId: String(patient?.id || idFromURL),
        };

        setBaseFormData(mergedData);
        setPatientId(patient?.id || idFromURL);

        setPage3Data((prev) => ({
          ...prev,
          ...(caseSheet?.page3Data || {}),
          problemList:
            typeof caseSheet?.page3Data?.problemList === 'string'
              ? caseSheet.page3Data.problemList
              : '',
          images: {
            ...prev.images,
            ...(caseSheet?.page3Data?.images || {}),
          },
          referredOut: Boolean(caseSheet?.page3Data?.referredOut),
          referralDetails: caseSheet?.page3Data?.referralDetails || '',
        }));
      } catch (error) {
        console.error(error);
        alert('Unable to load Page 3 data.');
      } finally {
        isHydratingRef.current = false;
      }
    };

    fetchPatient();
  }, [location.state, location.search]);

  const updateField = (field, value) => {
    hasUserEditedRef.current = true;
    setPage3Data((prev) => ({ ...prev, [field]: value }));
  };

  const persistPage3 = async ({ showErrorAlert = false } = {}) => {
    if (!patientId) {
      if (showErrorAlert) {
        alert('Patient ID missing. Please open Case Sheet from Patient Table.');
      }
      return false;
    }

    try {
      const payload = {
        ...(baseFormData || {}),
        id: String(patientId),
        patientRefId: String(patientId),
        page3Data,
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

      if (!res.ok) throw new Error('Failed to save Page 3');

      setBaseFormData(await res.json());
      return true;
    } catch (error) {
      console.error(error);
      if (showErrorAlert) {
        alert('Failed to save Page 3. Please try again.');
      }
      return false;
    }
  };

  // Autosave (700ms debounce)
  useEffect(() => {
    if (isHydratingRef.current) return;
    if (!hasUserEditedRef.current) return;
    if (!patientId) return;

    const timer = setTimeout(async () => {
      await persistPage3({ showErrorAlert: false });
    }, 700);

    return () => clearTimeout(timer);
  }, [page3Data, patientId]);

  const handlePrevious = () => {
    if (patientId) navigate(`${patientManagementPath('casesheet/page2')}?id=${patientId}`);
    else navigate(patientManagementPath('casesheet/page2'));
  };

  const handleSave = async () => {
    const ok = await persistPage3({ showErrorAlert: true });
    if (ok) alert('Page 3 saved successfully!');
  };

  const handlePrescription = async () => {
    const ok = await persistPage3({ showErrorAlert: true });
    if (!ok) return;

    navigate(patientManagementPath(`prescription/${patientId}`), {
      state: {
        formData: {
          ...(baseFormData || {}),
          page3Data,
          id: patientId,
        },
      },
    });
  };

  return (
    <div className="case-sheet-container">
      <Header />
      <AllergyAlert allergy={baseFormData?.allergy} />

      <InvestigationsSection
        data={page3Data.investigations}
        onChange={(val) => updateField('investigations', val)}
      />
      <FinalDiagnosis
        data={page3Data.finalDiagnosis}
        onChange={(val) => updateField('finalDiagnosis', val)}
      />
      <ProblemList
        data={page3Data.problemList}
        onChange={(val) => updateField('problemList', val)}
      />
      <TreatmentPlan
        data={page3Data.treatmentPlan}
        onChange={(val) => updateField('treatmentPlan', val)}
      />

      <BeforeAfterImages
        data={page3Data.images || { before: null, after: null }}
        onChange={(val) => {
          hasUserEditedRef.current = true;
          setPage3Data((prev) => ({
            ...prev,
            images: {
              ...(prev.images || { before: null, after: null }),
              ...(val || {}),
            },
          }));
        }}
      />

      <DoctorSignature
        // ✅ pass next visit date to DoctorSignature
        nextVisitDate={page3Data.nextVisitDate || ''}
        onNextVisitDateChange={(value) => updateField('nextVisitDate', value)}
        referredOut={Boolean(page3Data.referredOut)}
        referralDetails={page3Data.referralDetails || ''}
        onReferredOutChange={(checked) => {
          hasUserEditedRef.current = true;
          setPage3Data((prev) => ({
            ...prev,
            referredOut: checked,
            referralDetails: checked ? prev.referralDetails : '',
          }));
        }}
        onReferralDetailsChange={(value) => updateField('referralDetails', value)}
      />

      <div className="page-nav-group">
        <div className="form-buttons">
          <button type="button" className="nav-btn prev-btn" onClick={handlePrevious}>
            Previous Page
          </button>

          <button type="button" className="nav-btn save-btn" onClick={handleSave}>
            Save
          </button>

          <button type="button" className="nav-btn next-btn" onClick={handlePrescription}>
            Prescription
          </button>
        </div>
      </div>
    </div>
  );
};

export default CaseSheetPage3;
