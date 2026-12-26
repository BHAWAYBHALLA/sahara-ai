export interface Landmark {
  x: number;
  y: number;
  z?: number;
}

function dist(a: Landmark, b: Landmark): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * Conflict-free 21-landmark geometric Sign Language & A-Z Fingerspelling classifier
 * for MediaPipe Hands / GestureRecognizer.
 */
export function classifyHandSign(
  lm: Landmark[],
  mediapipeGesture?: string
): {
  letter: string | null;
  dailyKey:
    | 'hello'
    | 'bye'
    | 'water'
    | 'thanks'
    | 'ramp'
    | 'medical'
    | 'yes'
    | 'no'
    | 'okay'
    | 'call'
    | 'bathroom'
    | 'food'
    | 'calm'
    | 'iloveyou'
    | null;
  label: string | null;
} {
  if (!lm || lm.length < 21) {
    return { letter: null, dailyKey: null, label: null };
  }

  const wrist = lm[0];
  const palmSize = Math.max(0.05, dist(wrist, lm[9]));

  // Finger extension checks (tip farther from wrist than PIP joint)
  const indexUp = dist(wrist, lm[8]) > dist(wrist, lm[6]) * 1.14;
  const middleUp = dist(wrist, lm[12]) > dist(wrist, lm[10]) * 1.14;
  const ringUp = dist(wrist, lm[16]) > dist(wrist, lm[14]) * 1.14;
  const pinkyUp = dist(wrist, lm[20]) > dist(wrist, lm[18]) * 1.14;

  // Hooked index check (for letter X)
  const indexHooked =
    !indexUp && dist(wrist, lm[6]) > dist(wrist, lm[5]) * 1.1 && lm[8].y > lm[7].y;

  // Thumb extension & orientation
  const thumbOut = dist(lm[4], lm[17]) > dist(lm[3], lm[17]) * 1.2;
  const thumbUpDir = lm[4].y < lm[3].y && lm[4].y < lm[2].y;
  const thumbDownDir = lm[4].y > lm[3].y && lm[4].y > lm[2].y;

  // Orientation (vertical vs horizontal vs downward pointing for G / H / P / Q / J / Z)
  const indexHorizontal = Math.abs(lm[8].x - lm[5].x) > Math.abs(lm[8].y - lm[5].y) * 1.35;
  const indexDown = lm[8].y > lm[5].y + palmSize * 0.25;
  const indexDiagonal =
    Math.abs(lm[8].x - lm[5].x) > palmSize * 0.25 &&
    Math.abs(lm[8].y - lm[5].y) > palmSize * 0.25 &&
    lm[8].y < lm[5].y;
  const pinkyHorizontal = Math.abs(lm[20].x - lm[17].x) > Math.abs(lm[20].y - lm[17].y) * 1.25;

  // Pinch / touch & crossing distances
  const thumbIndexTouch = dist(lm[4], lm[8]) < palmSize * 0.34;
  const indexMiddleSpread = dist(lm[8], lm[12]) > palmSize * 0.3;
  const indexMiddleCrossed = dist(lm[8], lm[12]) < palmSize * 0.14;
  const thumbBetweenIndexMiddle = dist(lm[4], lm[10]) < palmSize * 0.32;

  // 1. High-confidence MediaPipe built-in gestures for daily reliability
  if (mediapipeGesture === 'Thumb_Up') {
    return { letter: 'A', dailyKey: 'yes', label: 'Thumbs Up (Yes)' };
  }
  if (mediapipeGesture === 'Thumb_Down') {
    return { letter: null, dailyKey: 'no', label: 'Thumbs Down (No)' };
  }
  if (mediapipeGesture === 'Open_Palm') {
    // High hand = Hi / Hello, Lower hand = Bye / Goodbye
    return wrist.y > 0.68
      ? { letter: 'B', dailyKey: 'bye', label: 'Low Open Hand (Bye)' }
      : { letter: 'B', dailyKey: 'hello', label: 'Open Hand (Hi / Hello)' };
  }
  if (mediapipeGesture === 'Closed_Fist') {
    return { letter: 'S', dailyKey: 'medical', label: 'Closed Fist (Medical)' };
  }
  if (mediapipeGesture === 'ILoveYou') {
    return { letter: null, dailyKey: 'iloveyou', label: 'I Love You Sign' };
  }

  // 2. Conflict-free 21-landmark geometric sign classification
  // "I Love You" (Thumb + Index + Pinky up, Middle + Ring curled)
  if (thumbOut && indexUp && !middleUp && !ringUp && pinkyUp) {
    return { letter: null, dailyKey: 'iloveyou', label: 'I Love You Sign' };
  }
  // Middle finger only up (distinguish offensive gesture cleanly so it never misreads as Water/1 Finger)
  if (!indexUp && middleUp && !ringUp && !pinkyUp) {
    return { letter: null, dailyKey: 'calm', label: 'Warning / Stay Calm' };
  }
  // "Y" / Call Me (Thumb + Pinky extended)
  if (thumbOut && !indexUp && !middleUp && !ringUp && pinkyUp) {
    return { letter: 'Y', dailyKey: 'call', label: 'Call Sign / Letter Y' };
  }

  // "F" / OK Sign (Thumb + Index touching, other 3 fingers up)
  if (thumbIndexTouch && middleUp && ringUp && pinkyUp) {
    return { letter: 'F', dailyKey: 'okay', label: 'OK Sign / Letter F' };
  }

  // "L" (Thumb out + Index up, others curled)
  if (thumbOut && indexUp && !middleUp && !ringUp && !pinkyUp) {
    return { letter: 'L', dailyKey: 'water', label: 'Letter L / Water' };
  }

  // "P" vs "K" (Thumb between Index + Middle up/down)
  if (thumbOut && indexUp && middleUp && !ringUp && !pinkyUp && thumbBetweenIndexMiddle) {
    return indexDown
      ? { letter: 'P', dailyKey: null, label: 'Letter P' }
      : { letter: 'K', dailyKey: 'thanks', label: 'Letter K' };
  }

  // "I" / Pinky only up -> Food / Hungry
  if (!thumbOut && !indexUp && !middleUp && !ringUp && pinkyUp) {
    return pinkyHorizontal
      ? { letter: 'J', dailyKey: 'food', label: 'Letter J / Hungry' }
      : { letter: 'I', dailyKey: 'food', label: 'Pinky Up (Food) / Letter I' };
  }

  // "Q" vs "G" vs "Z" vs "D" (Index only up)
  if (!thumbOut && indexUp && !middleUp && !ringUp && !pinkyUp) {
    if (indexDown) return { letter: 'Q', dailyKey: null, label: 'Letter Q' };
    if (indexHorizontal) return { letter: 'G', dailyKey: 'water', label: 'Point Side / Letter G' };
    if (indexDiagonal) return { letter: 'Z', dailyKey: null, label: 'Letter Z' };
    return { letter: 'D', dailyKey: 'water', label: '1 Finger / Letter D' };
  }

  // "X" (Hooked Index)
  if (indexHooked && !middleUp && !ringUp && !pinkyUp) {
    return { letter: 'X', dailyKey: null, label: 'Letter X' };
  }

  // "H" vs "R" vs "V" vs "U" (Index + Middle up)
  if (!thumbOut && indexUp && middleUp && !ringUp && !pinkyUp) {
    if (indexHorizontal) {
      return { letter: 'H', dailyKey: 'thanks', label: 'Letter H' };
    }
    if (indexMiddleCrossed) {
      return { letter: 'R', dailyKey: 'thanks', label: 'Crossed Fingers / Letter R' };
    }
    return indexMiddleSpread
      ? { letter: 'V', dailyKey: 'thanks', label: '2 Fingers / Letter V' }
      : { letter: 'U', dailyKey: 'thanks', label: '2 Fingers Together / Letter U' };
  }

  // "W" / 3 Fingers (Index + Middle + Ring up)
  if (!thumbOut && indexUp && middleUp && ringUp && !pinkyUp) {
    return { letter: 'W', dailyKey: 'ramp', label: '3 Fingers / Letter W' };
  }

  // "B" / 4 Fingers (4 fingers up, thumb tucked)
  if (!thumbOut && indexUp && middleUp && ringUp && pinkyUp) {
    return { letter: 'B', dailyKey: 'bathroom', label: '4 Fingers / Letter B' };
  }

  // "5" / Open Hand
  if (thumbOut && indexUp && middleUp && ringUp && pinkyUp) {
    return { letter: '5', dailyKey: 'hello', label: 'Open Hand (Hello)' };
  }

  // "A" (Fist with thumb up/side)
  if (thumbOut && thumbUpDir && !indexUp && !middleUp && !ringUp && !pinkyUp) {
    return { letter: 'A', dailyKey: 'yes', label: 'Letter A / Yes' };
  }

  // "O" (Thumb + Index curved close, others curled)
  if (thumbIndexTouch && !middleUp && !ringUp && !pinkyUp) {
    return { letter: 'O', dailyKey: 'okay', label: 'Letter O / Okay' };
  }

  // "C" (Curved open hand, thumb + index apart)
  const thumbIndexDist = dist(lm[4], lm[8]);
  if (
    thumbOut &&
    !indexUp &&
    !middleUp &&
    !ringUp &&
    !pinkyUp &&
    thumbIndexDist > palmSize * 0.45 &&
    thumbIndexDist < palmSize * 1.1
  ) {
    return { letter: 'C', dailyKey: null, label: 'Letter C' };
  }

  // "M", "N", "T", "E" (All fingertips curled down — distinguish by thumb position)
  if (!thumbOut && !indexUp && !middleUp && !ringUp && !pinkyUp) {
    const tipsCurled =
      dist(lm[8], lm[5]) < palmSize * 0.55 &&
      dist(lm[12], lm[9]) < palmSize * 0.55 &&
      dist(lm[16], lm[13]) < palmSize * 0.55;
    if (tipsCurled) {
      if (dist(lm[4], lm[14]) < palmSize * 0.25) {
        return { letter: 'M', dailyKey: null, label: 'Letter M' };
      }
      if (dist(lm[4], lm[10]) < palmSize * 0.25) {
        return { letter: 'N', dailyKey: null, label: 'Letter N' };
      }
      if (dist(lm[4], lm[6]) < palmSize * 0.25) {
        return { letter: 'T', dailyKey: null, label: 'Letter T' };
      }
      return { letter: 'E', dailyKey: 'medical', label: 'Curled Hand / Letter E' };
    }
  }

  // Thumb down fallback
  if (thumbOut && thumbDownDir && !indexUp && !middleUp && !ringUp && !pinkyUp) {
    return { letter: null, dailyKey: 'no', label: 'Thumbs Down (No)' };
  }

  return { letter: null, dailyKey: null, label: null };
}
