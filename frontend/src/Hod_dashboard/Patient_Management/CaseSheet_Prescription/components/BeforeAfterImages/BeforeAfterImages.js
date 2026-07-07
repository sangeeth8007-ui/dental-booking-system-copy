import React, { useRef } from 'react';
import './BeforeAfterImages.css';

function BeforeAfterImages({ data = { before: null, after: null }, onChange }) {
  const beforeRef = useRef(null);
  const afterRef = useRef(null);

  const safe = {
    before: data?.before || null, // string | null
    after: data?.after || null,   // string | null
  };

  const handlePick = (slot) => {
    if (slot === 'before') beforeRef.current?.click();
    if (slot === 'after') afterRef.current?.click();
  };

  const handleRemove = (slot) => {
    onChange?.({ [slot]: null }); // PATCH only
  };

  const handleFileChange = (slot, e) => {
    const file = e.target.files?.[0] || null;
    if (!file) return;

    // Store only filename (no base64/file object/size)
    onChange?.({ [slot]: file.name }); // PATCH only

    // Allow selecting same file again later
    if (slot === 'before' && beforeRef.current) beforeRef.current.value = '';
    if (slot === 'after' && afterRef.current) afterRef.current.value = '';
  };

  return (
    <div className="before-after-images">
      <div className="before-after-grid">
        {/* Before */}
        <div className="before-after-card">
          <h3 className="before-after-label">Before Treatment</h3>

          <div className="before-after-actions">
            <button
              type="button"
              className="before-after-upload-btn"
              onClick={() => handlePick('before')}
            >
              {safe.before ? 'Replace before image' : 'Upload before image'}
            </button>

            {safe.before && (
              <button
                type="button"
                className="before-after-upload-btn before-after-remove-btn"
                onClick={() => handleRemove('before')}
              >
                Remove before image
              </button>
            )}
          </div>

          <input
            type="file"
            accept="image/*"
            ref={beforeRef}
            className="hidden-file-input"
            onChange={(e) => handleFileChange('before', e)}
          />

          {safe.before && (
            <div className="before-after-file-name">📄 {safe.before}</div>
          )}
        </div>

        {/* After */}
        <div className="before-after-card">
          <h3 className="before-after-label">After Treatment</h3>

          <div className="before-after-actions">
            <button
              type="button"
              className="before-after-upload-btn"
              onClick={() => handlePick('after')}
            >
              {safe.after ? 'Replace after image' : 'Upload after image'}
            </button>

            {safe.after && (
              <button
                type="button"
                className="before-after-upload-btn before-after-remove-btn"
                onClick={() => handleRemove('after')}
              >
                Remove after image
              </button>
            )}
          </div>

          <input
            type="file"
            accept="image/*"
            ref={afterRef}
            className="hidden-file-input"
            onChange={(e) => handleFileChange('after', e)}
          />

          {safe.after && (
            <div className="before-after-file-name">📄 {safe.after}</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default BeforeAfterImages;