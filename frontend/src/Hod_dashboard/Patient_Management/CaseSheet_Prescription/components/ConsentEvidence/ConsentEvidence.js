import React from 'react';
import './ConsentEvidence.css';

function ConsentEvidence({ data = {}, onChange, error }) {
  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    onChange('signedConsentFile', file);
    onChange('signedConsentFileName', file ? file.name : '');
  };

  const handleVideoClick = () => {
    alert('Video recording feature will be added later.');
  };

  return (
    <div className="section consent-evidence">
      <h2 className="section-title">Consent Evidence</h2>

      {/* 1) Video Consent */}
      <div className="evidence-block">
        <label className="evidence-label">
          Video Consent Recording <span className="required">*</span>
        </label>
        <button type="button" className="evidence-btn" onClick={handleVideoClick}>
          Start Video Recording
        </button>
      </div>

      {/* 2) Signed Consent Upload */}
      <div className="evidence-block">
        <label className="evidence-label">
          Upload Signed Consent Form (PDF) <span className="required">*</span>
        </label>

        <input
          type="file"
          accept=".pdf"
          className="evidence-file-input"
          onChange={handleFileChange}
        />

        {error && <span className="error">{error}</span>}

        {!!data?.signedConsentFileName && (
          <p className="file-name-display">
            Selected: <strong>{data.signedConsentFileName}</strong>
          </p>
        )}
      </div>
    </div>
  );
}

export default ConsentEvidence;