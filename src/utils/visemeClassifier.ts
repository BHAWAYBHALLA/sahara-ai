export type VisemeCode = 'MBP' | 'FV' | 'OU' | 'AA' | 'EI' | 'REST';

export interface VisemeResult {
  code: VisemeCode;
  label: string;
}

/**
 * Classifies MediaPipe FaceLandmarker 52 blendshapes into core visual speech visemes:
 * - MBP: Lips pressed together (M, B, P, प/फ/ब/म)
 * - FV: Lower lip tucked under teeth (F, V, फ/व)
 * - OU: Rounded / puckered lips (O, U, W, उ/ऊ/ओ)
 * - AA: Wide open jaw (A, Ah, आ/अ)
 * - EI: Stretched / wide smile lips (E, I, इ/ई/ए)
 */
export function classifyViseme(
  getScore: (name: string) => number
): VisemeResult {
  const jawOpen = getScore('jawOpen');
  const pucker = getScore('mouthPucker');
  const funnel = getScore('mouthFunnel');
  const press = (getScore('mouthPressLeft') + getScore('mouthPressRight')) / 2;
  const rollLower = getScore('mouthRollLower');
  const stretch = (getScore('mouthStretchLeft') + getScore('mouthStretchRight')) / 2;
  const smile = (getScore('mouthSmileLeft') + getScore('mouthSmileRight')) / 2;

  if (jawOpen >= 0.34) {
    return { code: 'AA', label: 'A/Ah (Jaw Open)' };
  }
  if (rollLower >= 0.24 && jawOpen < 0.22) {
    return { code: 'FV', label: 'F/V (Lip-Teeth)' };
  }
  if ((pucker >= 0.44 || funnel >= 0.42) && jawOpen < 0.26) {
    return { code: 'OU', label: 'O/U (Round)' };
  }
  if (press >= 0.28 && jawOpen < 0.12) {
    return { code: 'MBP', label: 'M/B/P (Lips Pressed)' };
  }
  if ((stretch >= 0.34 || smile >= 0.46) && jawOpen < 0.24) {
    return { code: 'EI', label: 'E/I (Stretched)' };
  }
  if (jawOpen >= 0.19) {
    return { code: 'AA', label: 'Speaking Motion' };
  }

  return { code: 'REST', label: 'Relaxed' };
}

export type EmotionLabel = 'Happy' | 'Excited' | 'Angry' | 'Sad / Pain' | 'Calm';

/**
 * Classifies MediaPipe FaceLandmarker blendshapes into live facial emotions:
 * Happy, Excited, Angry, Sad / Pain, or Calm.
 */
export function classifyEmotion(getScore: (name: string) => number): EmotionLabel {
  const smile = (getScore('mouthSmileLeft') + getScore('mouthSmileRight')) / 2;
  const browDown = (getScore('browDownLeft') + getScore('browDownRight')) / 2;
  const browUp = getScore('browInnerUp');
  const eyeWide = (getScore('eyeWideLeft') + getScore('eyeWideRight')) / 2;
  const frown = (getScore('mouthFrownLeft') + getScore('mouthFrownRight')) / 2;
  const jawOpen = getScore('jawOpen');

  if (browDown >= 0.35 && (frown >= 0.25 || jawOpen < 0.2)) {
    return 'Angry';
  }
  if (browUp >= 0.35 && eyeWide >= 0.28 && jawOpen >= 0.2) {
    return 'Excited';
  }
  if (smile >= 0.42) {
    return 'Happy';
  }
  if (frown >= 0.32 && browUp >= 0.2) {
    return 'Sad / Pain';
  }
  return 'Calm';
}
