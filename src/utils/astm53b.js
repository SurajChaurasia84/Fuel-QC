/**
 * ASTM Table 53B - Convert Observed Density to Standard Density at 15°C
 * for Refined Petroleum Products (Group B - Gasoline/Petrol).
 * 
 * Equations are based on API MPMS Chapter 11.1 / ASTM D1250:
 * - Reference temperature: 15°C
 * - Input observed density in g/ml (e.g. 0.745) which is converted to kg/m³ (745)
 * - Input temperature in Celsius
 */
export function calculateStandardDensity(observedDensityGml, tempC) {
  // Convert density from g/ml to kg/m³
  const rhoObs = observedDensityGml * 1000;
  const dT = tempC - 15.0;

  let rho15 = rhoObs; // First approximation
  let converged = false;
  const maxIterations = 50;
  const tolerance = 1e-6;

  for (let i = 0; i < maxIterations; i++) {
    let alpha = 0;

    // Apply the standard coefficients depending on the density region at 15°C
    if (rho15 <= 770.0) {
      // Gasoline/Petrol range
      const k0 = 346.42278;
      const k1 = 0.43884;
      alpha = (k0 + k1 * rho15) / (rho15 * rho15);
    } else if (rho15 < 778.0) {
      // Transition Zone
      const a = -0.0033612;
      const b = 2680.32;
      alpha = a + b / (rho15 * rho15);
    } else {
      // Kerosene/Diesel range
      const k0 = 594.5418;
      const k1 = 0.0;
      alpha = (k0 + k1 * rho15) / (rho15 * rho15);
    }

    // Volume Correction Factor (VCF) formula from 15°C to observed temperature
    const vcf = Math.exp(-alpha * dT * (1.0 + 0.8 * alpha * dT));
    
    // Solve for standard density at 15°C: rho_15 = rho_obs / VCF
    const nextRho15 = rhoObs / vcf;

    if (Math.abs(nextRho15 - rho15) < tolerance) {
      rho15 = nextRho15;
      converged = true;
      break;
    }
    rho15 = nextRho15;
  }

  // Convert back to g/ml (or g/cm³)
  const standardDensityGml = rho15 / 1000;

  // Quality check: India standard density range for Motor Spirit (Gasoline/Petrol) is 0.720 to 0.775 g/ml
  const isPass = standardDensityGml >= 0.720 && standardDensityGml <= 0.775;

  return {
    observedDensity: observedDensityGml,
    observedTemp: tempC,
    standardDensity: parseFloat(standardDensityGml.toFixed(5)),
    isPass,
    converged,
    // VCF = Observed Density / Standard Density
    vcf: parseFloat((rhoObs / rho15).toFixed(6))
  };
}

/**
 * Quantity Check
 * Volume = Weight (grams) / Observed Density (g/ml)
 * Returns the calculated volume, short filling amount, and status
 */
export function calculateQuantity(weightGrams, observedDensityGml, targetVolumeMl = 500) {
  if (!weightGrams || !observedDensityGml) {
    return { volumeMl: 0, isShort: false, shortMl: 0 };
  }

  // Volume in ml = weight in grams / density in g/ml
  const volumeMl = weightGrams / observedDensityGml;
  const isShort = volumeMl < targetVolumeMl;
  const shortMl = isShort ? targetVolumeMl - volumeMl : 0;

  return {
    volumeMl: parseFloat(volumeMl.toFixed(2)),
    isShort,
    shortMl: parseFloat(shortMl.toFixed(2)),
    targetVolumeMl
  };
}
