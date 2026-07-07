import React from 'react';
import './VitalSigns.css';

function VitalSigns({ data = {}, onChange, errors = {} }) {
  const {
    height = '',
    weight = '',
    bmi = '',
    spo2 = '',
    pulse = '',
    bloodPressure = '',
    temperature = '',
    respiratoryRate = '',
  } = data;

  return (
    <div className="section vital-signs">
      <h2 className="section-title">Vital Signs</h2>

      <div className="vitals-grid">
        <div className="form-group">
          <label>
            Height (cm) <span className="required">*</span>
          </label>
          <input
            type="number"
            min="0"
            placeholder="cm"
            value={height}
            onChange={(e) => onChange('height', e.target.value)}
          />
          {errors.height && <span className="error">{errors.height}</span>}
        </div>

        <div className="form-group">
          <label>
            Weight (kg) <span className="required">*</span>
          </label>
          <input
            type="number"
            min="0"
            placeholder="kg"
            value={weight}
            onChange={(e) => onChange('weight', e.target.value)}
          />
          {errors.weight && <span className="error">{errors.weight}</span>}
        </div>

        <div className="form-group">
          <label>BMI (kg/m²)</label>
          <input
            type="text"
            value={bmi}
            readOnly
            placeholder="Auto-calculated"
            className="readonly-input"
          />
        </div>

        <div className="form-group">
          <label>
            SpO2 (%) <span className="required">*</span>
          </label>
          <input
            type="number"
            min="0"
            max="100"
            placeholder="%"
            value={spo2}
            onChange={(e) => onChange('spo2', e.target.value)}
          />
          {errors.spo2 && <span className="error">{errors.spo2}</span>}
        </div>

        <div className="form-group">
          <label>
            Pulse (bpm) <span className="required">*</span>
          </label>
          <input
            type="number"
            min="0"
            placeholder="bpm"
            value={pulse}
            onChange={(e) => onChange('pulse', e.target.value)}
          />
          {errors.pulse && <span className="error">{errors.pulse}</span>}
        </div>

        <div className="form-group">
          <label>
            Blood Pressure <span className="required">*</span>
          </label>
          <input
            type="text"
            placeholder="e.g. 120/80 mmHg"
            value={bloodPressure}
            onChange={(e) => onChange('bloodPressure', e.target.value)}
          />
          {errors.bloodPressure && <span className="error">{errors.bloodPressure}</span>}
        </div>

        <div className="form-group">
          <label>Temperature (°F)</label>
          <input
            type="number"
            step="0.1"
            placeholder="°F (optional)"
            value={temperature}
            onChange={(e) => onChange('temperature', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Respiratory Rate (mins)</label>
          <input
            type="number"
            min="0"
            placeholder="mins (optional)"
            value={respiratoryRate}
            onChange={(e) => onChange('respiratoryRate', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}

export default VitalSigns;