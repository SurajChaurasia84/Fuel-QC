import React, { useState, useEffect } from 'react';
import { 
  Droplet, 
  Thermometer, 
  Scale, 
  FileDown, 
  Play, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  Info,
  Clock,
  Gauge
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { calculateStandardDensity, calculateQuantity } from './utils/astm53b';
import { generatePDFReport } from './utils/pdfGenerator';

export default function App() {
  // Input fields state
  const [density, setDensity] = useState('');
  const [temperature, setTemperature] = useState(25);
  const [weight, setWeight] = useState('');
  
  // Results and display states
  const [results, setResults] = useState(null);
  const [errors, setErrors] = useState({});
  const [timeStr, setTimeStr] = useState('');

  // Update clock widget
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setTimeStr(date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Validation function
  const validateForm = () => {
    const newErrors = {};
    const dVal = parseFloat(density);
    const wVal = parseFloat(weight);

    if (isNaN(dVal)) {
      newErrors.density = 'Density numeric value daalein.';
    } else if (dVal < 0.710 || dVal > 0.790) {
      newErrors.density = 'Allowed density range: 0.710 to 0.790 g/ml';
    }

    if (isNaN(wVal)) {
      newErrors.weight = 'Weight numeric value daalein.';
    } else if (wVal <= 0) {
      newErrors.weight = 'Weight 0 se zyada hona chahiye.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Perform Calculations
  const handleCalculate = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const dVal = parseFloat(density);
    const tVal = parseFloat(temperature);
    const wVal = parseFloat(weight);

    const qualityResult = calculateStandardDensity(dVal, tVal);
    const quantityResult = calculateQuantity(wVal, dVal, 500);

    const checkDetails = {
      observedDensity: dVal,
      observedTemp: tVal,
      standardDensity: qualityResult.standardDensity,
      isPass: qualityResult.isPass,
      weight: wVal,
      volume: quantityResult.volumeMl,
      isShort: quantityResult.isShort,
      shortMl: quantityResult.shortMl,
      targetVolume: 500
    };

    setResults(checkDetails);

    // Trigger celebration confetti if it PASSES
    if (qualityResult.isPass) {
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#34d399', '#059669', '#d97706']
      });
    }
  };

  // Reset Form
  const handleReset = () => {
    setDensity('');
    setTemperature(25);
    setWeight('');
    setResults(null);
    setErrors({});
  };

  // Download PDF Report
  const handleDownloadPDF = () => {
    if (!results) return;
    generatePDFReport(results);
  };

  return (
    <div className="app-container">
      {/* App Header */}
      <header className="app-header">
        <div className="brand">
          <Droplet className="brand-icon" size={26} />
          <div className="brand-title">
            <h1>Fuel QC Check</h1>
            <span>Petroleum Inspector Dashboard</span>
          </div>
        </div>
        <div className="clock-widget">
          <Clock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
          {timeStr}
        </div>
      </header>

      {/* Main Form Panel */}
      <div className="card">
        <div className="card-title">
          <Gauge size={18} />
          <span>Enter Test Parameters</span>
        </div>
        
        <form onSubmit={handleCalculate}>
          {/* Input Dabba 1: Density */}
          <div className="form-group">
            <div className="label-container">
              <label htmlFor="density">Dabba 1: Observed Density</label>
              <span className="input-range-info">Range: 0.710 - 0.790</span>
            </div>
            <div className="input-wrapper">
              <input
                id="density"
                type="number"
                step="0.0001"
                placeholder="e.g. 0.745"
                value={density}
                onChange={(e) => setDensity(e.target.value)}
              />
              <Droplet className="input-icon" size={16} />
              <span className="input-unit">g/ml</span>
            </div>
            {errors.density && <div className="error-msg">{errors.density}</div>}
          </div>

          {/* Input Dabba 2: Temperature */}
          <div className="form-group">
            <div className="label-container">
              <label htmlFor="temp">Dabba 2: Temperature</label>
              <span className="input-range-info">{temperature}°C</span>
            </div>
            <div className="input-wrapper">
              <input
                id="temp"
                type="number"
                placeholder="Celsius"
                value={temperature}
                onChange={(e) => setTemperature(e.target.value)}
              />
              <Thermometer className="input-icon" size={16} />
              <span className="input-unit">°C</span>
            </div>
            <div className="slider-control">
              <input
                type="range"
                min="0"
                max="50"
                step="1"
                value={temperature}
                onChange={(e) => setTemperature(parseInt(e.target.value))}
              />
            </div>
          </div>

          {/* Input Dabba 3: Weight */}
          <div className="form-group">
            <div className="label-container">
              <label htmlFor="weight">Dabba 3: Weight (weighing machine)</label>
              <span className="input-range-info">Target Vol: 500ml</span>
            </div>
            <div className="input-wrapper">
              <input
                id="weight"
                type="number"
                step="0.1"
                placeholder="e.g. 372.5"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
              />
              <Scale className="input-icon" size={16} />
              <span className="input-unit">grams</span>
            </div>
            {errors.weight && <div className="error-msg">{errors.weight}</div>}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
            <button type="submit" className="btn-primary" style={{ flex: 2 }}>
              <Play size={16} /> Calculate
            </button>
            <button type="button" className="btn-secondary" onClick={handleReset} style={{ flex: 1, marginTop: '8px', padding: '14px' }}>
              <RefreshCw size={16} /> Reset
            </button>
          </div>
        </form>
      </div>

      {/* Results Panel */}
      {results && (
        <div className="card" style={{ animation: 'slideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
          <div className="card-title">
            <CheckCircle size={18} />
            <span>Audit Findings</span>
          </div>

          {/* Large Quality QC Check Status */}
          <div className="results-header">
            <span className="qc-sub-text">ASTM 53B Corrected Density QC</span>
            <div className={`badge-qc ${results.isPass ? 'pass' : 'fail'}`}>
              {results.isPass ? 'PASS' : 'FAIL'}
            </div>
            <p className="qc-sub-text">
              {results.isPass 
                ? 'Density range (0.720 - 0.775) ke andar hai.' 
                : 'Density standard range ke bahar hai.'}
            </p>
          </div>

          {/* Quantity Audit Status Banner */}
          {results.isShort ? (
            <div className="shortage-banner alert">
              <AlertTriangle size={18} />
              <span>Short-filling detected: {results.shortMl.toFixed(1)} ml short</span>
            </div>
          ) : (
            <div className="shortage-banner success">
              <CheckCircle size={18} />
              <span>Full volume detected: {results.volume.toFixed(1)} ml (No Shortage)</span>
            </div>
          )}

          {/* Analytical details table */}
          <table className="data-table">
            <tbody>
              <tr>
                <td className="label">Observed Density</td>
                <td className="value">{results.observedDensity.toFixed(4)} g/ml</td>
              </tr>
              <tr>
                <td className="label">Observed Temp</td>
                <td className="value">{results.observedTemp}°C</td>
              </tr>
              <tr>
                <td className="label">Density at 15°C (Corrected)</td>
                <td className="value highlight">{results.standardDensity.toFixed(4)} g/ml</td>
              </tr>
              <tr>
                <td className="label">Standard Limits</td>
                <td className="value">0.7200 - 0.7750 g/ml</td>
              </tr>
              <tr>
                <td className="label">Sample Weight</td>
                <td className="value">{results.weight.toFixed(1)} g</td>
              </tr>
              <tr>
                <td className="label">Computed Volume</td>
                <td className="value highlight">{results.volume.toFixed(1)} ml</td>
              </tr>
            </tbody>
          </table>

          {/* PDF Download Action */}
          <button className="btn-secondary" onClick={handleDownloadPDF} style={{ width: '100%', marginTop: '16px' }}>
            <FileDown size={18} /> Download PDF Report
          </button>
        </div>
      )}

      {/* Info Card */}
      {!results && (
        <div className="card" style={{ display: 'flex', flexDirection: 'row', gap: '12px', alignItems: 'flex-start', padding: '16px' }}>
          <Info className="brand-icon" size={18} style={{ marginTop: '2px', flexShrink: 0 }} />
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            <strong style={{ color: '#fff' }}>Hidayat:</strong> Dabba 1 mein density aur Dabba 2 mein temperature daalkar ASTM Table 53B ke hisab se 15°C ki standard density check hoti hai. Dabba 3 mein weight enter karke quantity accuracy check ki jaati hai (500ml container volume).
          </div>
        </div>
      )}
    </div>
  );
}
