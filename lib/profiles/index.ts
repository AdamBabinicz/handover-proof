import { carRentalProfile } from './car-rental'
import type { InspectionProfile, SampleCase, SampleCaseId } from '../types'

/** The profile the current UI is bound to. Swap to add another domain. */
export const activeProfile: InspectionProfile = carRentalProfile

export function getSampleCase(
  profile: InspectionProfile,
  caseId: string | undefined | null,
): SampleCase {
  const match = profile.sampleCases.find((item) => item.id === caseId)
  return match ?? profile.sampleCases[0]
}

export function isSampleCaseId(value: string): value is SampleCaseId {
  return activeProfile.sampleCases.some((item) => item.id === value)
}
