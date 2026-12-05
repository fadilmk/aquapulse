// WQI Calculation Service
// Implements basic Water Quality Index calculation

export const calculateWQI = (parameters) => {
  // Simplified WQI calculation based on common parameters
  // In production, this would use standard WQI methodologies (NSF, CCME, etc.)

  const {
    ph = 7.0,
    dissolvedOxygen = 8.0,
    turbidity = 2.0,
    nitrogenLevels = 1.0,
    phosphorusLevels = 0.3,
    bacterialCount = 100,
  } = parameters

  // Individual sub-index calculations (0-100 scale)
  let subIndices = []

  // pH sub-index (optimal 6.5-8.5)
  const phIndex = calculatePhIndex(ph)
  subIndices.push(phIndex)

  // Dissolved Oxygen sub-index (higher is better, optimal > 8)
  const doIndex = calculateDoIndex(dissolvedOxygen)
  subIndices.push(doIndex)

  // Turbidity sub-index (lower is better, optimal < 1)
  const turbidityIndex = calculateTurbidityIndex(turbidity)
  subIndices.push(turbidityIndex)

  // Nutrient sub-index (lower is better)
  const nutrientIndex = calculateNutrientIndex(nitrogenLevels, phosphorusLevels)
  subIndices.push(nutrientIndex)

  // Bacterial sub-index (lower is better, optimal < 100)
  const bacterialIndex = calculateBacterialIndex(bacterialCount)
  subIndices.push(bacterialIndex)

  // Calculate weighted average
  const wqi = Math.round(subIndices.reduce((a, b) => a + b, 0) / subIndices.length)
  return Math.min(100, Math.max(0, wqi))
}

const calculatePhIndex = (ph) => {
  // Optimal pH: 6.5-8.5
  if (ph >= 6.5 && ph <= 8.5) {
    return 100
  } else if (ph >= 6.0 && ph <= 9.0) {
    return 80
  } else if (ph >= 5.5 && ph <= 9.5) {
    return 60
  } else if (ph >= 5.0 && ph <= 10.0) {
    return 40
  }
  return 20
}

const calculateDoIndex = (do_mg) => {
  // Dissolved Oxygen in mg/L
  if (do_mg >= 8) {
    return 100
  } else if (do_mg >= 6) {
    return 80
  } else if (do_mg >= 4) {
    return 60
  } else if (do_mg >= 2) {
    return 40
  }
  return 20
}

const calculateTurbidityIndex = (turbidity) => {
  // Turbidity in NTU (Nephelometric Turbidity Units)
  if (turbidity <= 1) {
    return 100
  } else if (turbidity <= 3) {
    return 80
  } else if (turbidity <= 5) {
    return 60
  } else if (turbidity <= 10) {
    return 40
  }
  return 20
}

const calculateNutrientIndex = (nitrogen, phosphorus) => {
  // Combined nutrient score (mg/L)
  const totalNutrients = nitrogen + phosphorus
  if (totalNutrients <= 1) {
    return 100
  } else if (totalNutrients <= 2) {
    return 80
  } else if (totalNutrients <= 3) {
    return 60
  } else if (totalNutrients <= 5) {
    return 40
  }
  return 20
}

const calculateBacterialIndex = (bacterialCount) => {
  // Bacterial count in CFU/100mL
  if (bacterialCount <= 100) {
    return 100
  } else if (bacterialCount <= 500) {
    return 80
  } else if (bacterialCount <= 1000) {
    return 60
  } else if (bacterialCount <= 2000) {
    return 40
  }
  return 20
}

export default {
  calculateWQI,
}
