import {
  NEBIUS_BASE_URL,
  NEBIUS_MODEL_ID,
  NEBIUS_MODEL_LABEL,
  NEBIUS_PROVIDER_LABEL,
} from '../nebius-client'
import type { InspectionProfile } from '../types'

const SAMPLE_SIZE = { width: 1152, height: 864 } as const

/**
 * Every car-rental specific value lives here: zones, illustrative sample cases
 * and overlay boxes (stage units, see lib/stage.ts). Swap this module for an
 * apartment or equipment profile and the views keep working unchanged.
 */
export const carRentalProfile: InspectionProfile = {
  id: 'car-rental',
  zones: [
    { id: 'front', order: 1 },
    { id: 'rear', order: 2 },
    { id: 'left', order: 3 },
    { id: 'right', order: 4 },
    { id: 'wheels', order: 5 },
    { id: 'windshield', order: 6 },
  ],
  capture: {
    acceptedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.heic', '.heif', '.avif'],
    acceptedMimeTypes: [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/heic',
      'image/heif',
      'image/avif',
    ],
    videoExtensions: ['.mp4', '.mov', '.webm'],
    targetFormat: 'avif',
  },
  model: {
    provider: NEBIUS_PROVIDER_LABEL,
    label: NEBIUS_MODEL_LABEL,
    id: NEBIUS_MODEL_ID,
    baseUrl: NEBIUS_BASE_URL,
  },
  sampleCases: [
    {
      id: 'front-bumper-scratch',
      zoneId: 'front',
      featuredSeverity: 'new-damage',
      before: { src: '/samples/bumper-before.avif', ...SAMPLE_SIZE, format: 'avif' },
      after: { src: '/samples/bumper-after.avif', ...SAMPLE_SIZE, format: 'avif' },
      findings: [
        {
          id: 'front-bumper-scratch:damage',
          code: 'bumper-scratch',
          zoneId: 'front',
          severity: 'new-damage',
          box: { x: 120, y: 155, width: 270, height: 270 },
          side: 'return',
        },
        {
          id: 'front-bumper-scratch:noise',
          code: 'bumper-grille-dirt',
          zoneId: 'front',
          severity: 'filtered-noise',
          box: { x: 405, y: 135, width: 280, height: 155 },
          side: 'return',
        },
      ],
    },
    {
      id: 'door-panel-shadow-noise',
      zoneId: 'right',
      featuredSeverity: 'filtered-noise',
      before: { src: '/samples/door-before.avif', ...SAMPLE_SIZE, format: 'avif' },
      after: { src: '/samples/door-after.avif', ...SAMPLE_SIZE, format: 'avif' },
      findings: [
        {
          id: 'door-panel-shadow-noise:noise',
          code: 'door-shadow',
          zoneId: 'right',
          severity: 'filtered-noise',
          box: { x: 270, y: 180, width: 650, height: 260 },
          side: 'return',
        },
        {
          id: 'door-panel-shadow-noise:wear',
          code: 'door-stone-chip',
          zoneId: 'right',
          severity: 'pre-existing-wear',
          box: { x: 335, y: 565, width: 80, height: 80 },
          side: 'return',
        },
      ],
    },
    {
      id: 'alloy-wheel-curb-mark',
      zoneId: 'wheels',
      featuredSeverity: 'pre-existing-wear',
      before: { src: '/samples/wheel-before.avif', ...SAMPLE_SIZE, format: 'avif' },
      after: { src: '/samples/wheel-after.avif', ...SAMPLE_SIZE, format: 'avif' },
      findings: [
        {
          id: 'alloy-wheel-curb-mark:wear',
          code: 'wheel-curb-rash',
          zoneId: 'wheels',
          severity: 'pre-existing-wear',
          box: { x: 600, y: 490, width: 150, height: 175 },
          side: 'return',
        },
        {
          id: 'alloy-wheel-curb-mark:noise',
          code: 'wheel-tyre-dust',
          zoneId: 'wheels',
          severity: 'filtered-noise',
          box: { x: 255, y: 165, width: 205, height: 190 },
          side: 'return',
        },
      ],
    },
  ],
}
