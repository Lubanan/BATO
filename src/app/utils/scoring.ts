export interface ScoredVariables {
  age: number
  sex: 'male' | 'female'
  anemia: boolean
  hypertension: boolean
  diabetes: boolean
  cardiovascularDisease: boolean
  congestiveHeartFailure: boolean
  peripheralVascularDisease: boolean
  proteinuria: boolean
}

export interface ScoredResult {
  totalScore: number
  riskTier: 'negative' | 'positive'
  riskLabel: string
  variables: ScoredVariables
  timestamp: string
}

// SCORED model point assignments
export function calculateScoredPoints(variables: ScoredVariables): number {
  let points = 0

  // Age scoring
  if (variables.age >= 50 && variables.age <= 59) points += 2
  else if (variables.age >= 60 && variables.age <= 69) points += 3
  else if (variables.age >= 70) points += 4

  // Sex (Female = 1 point)
  if (variables.sex === 'female') points += 1

  // Anemia (1 point)
  if (variables.anemia) points += 1

  // Hypertension (1 point)
  if (variables.hypertension) points += 1

  // Diabetes (1 point)
  if (variables.diabetes) points += 1

  // Cardiovascular disease (1 point)
  if (variables.cardiovascularDisease) points += 1

  // Congestive heart failure (1 point)
  if (variables.congestiveHeartFailure) points += 1

  // Peripheral vascular disease (1 point)
  if (variables.peripheralVascularDisease) points += 1

  // Proteinuria (1 point)
  if (variables.proteinuria) points += 1

  return points
}

export function getRiskTier(score: number): 'negative' | 'positive' {
  return score <= 3 ? 'negative' : 'positive'
}

export function getRiskLabel(score: number): string {
  return score <= 3
    ? `Screen Negative (Score ${score})`
    : `Screen Positive (Score ${score})`
}

export function createScoredResult(variables: ScoredVariables): ScoredResult {
  const totalScore = calculateScoredPoints(variables)
  const riskTier = getRiskTier(totalScore)
  const riskLabel = getRiskLabel(totalScore)

  return {
    totalScore,
    riskTier,
    riskLabel,
    variables,
    timestamp: new Date().toISOString(),
  }
}
