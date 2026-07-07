import React, { useRef } from 'react';
import VoiceInput from '../VoiceInput/VoiceInput';
import './OtherFindings.css';

const OtherFindings = ({ data, onChange }) => {
  const fileInputRef = useRef(null);
  const safe = data || { findings: '', xrayFileName: '' };

  const handleAttachXray = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    onChange?.('xrayFileName', file ? file.name : '');
  };

  return (
    <div className="section other-findings">
      <h2 className="section-title">Other Findings</h2>

      <VoiceInput
        value={safe.findings}
        onChange={(val) => onChange?.('findings', val)}
        placeholder="Enter other findings..."
      />

      <div className="xray-attach-group">
        <button type="button" className="xray-btn" onClick={handleAttachXray}>
          Attach X-Ray
        </button>

        <input
          type="file"
          accept="image/*"
          ref={fileInputRef}
          className="hidden-file-input"
          onChange={handleFileChange}
        />
      </div>

      {safe.xrayFileName && (
        <div className="xray-preview">
          <span className="xray-filename">📄 {safe.xrayFileName}</span>
        </div>
      )}
    </div>
  );
};

export default OtherFindings;