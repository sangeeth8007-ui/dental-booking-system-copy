import React from 'react';
import './DoctorSignature.css';

const DoctorSignature = ({
  // ✅ NEW: Next visit date
  nextVisitDate = '',
  onNextVisitDateChange,

  referredOut = false,
  referralDetails = '',
  onReferredOutChange,
  onReferralDetailsChange,
}) => {
  return (
    <div className="doctor-signature">
      <div className="signature-line-area">
        {/* LEFT: Next visit + Referral block */}
        <div className="referral-block">
          {/* ✅ Next Visit Date */}
          <label className="referral-checkbox-label" style={{ cursor: 'default' }}>
            <span>Next Visit Date</span>
          </label>

          <input
            type="date"
            className="referral-input"
            value={nextVisitDate || ''}
            onChange={(e) => onNextVisitDateChange?.(e.target.value)}
          />

          {/* Referred Out */}
          <label className="referral-checkbox-label">
            <input
              type="checkbox"
              checked={referredOut}
              onChange={(e) => onReferredOutChange?.(e.target.checked)}
            />
            <span>Referred Out</span>
          </label>

          {referredOut && (
            <input
              type="text"
              className="referral-input"
              placeholder="Enter referral details"
              value={referralDetails}
              onChange={(e) => onReferralDetailsChange?.(e.target.value)}
            />
          )}
        </div>

        {/* RIGHT: Signature block */}
        <div className="signature-placeholder">
          <div className="signature-line" />
          <p className="signature-label">
            Doctor&apos;s Signature &amp; Seal
            <br />
            with Reg No.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DoctorSignature;