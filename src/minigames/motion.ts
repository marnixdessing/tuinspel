import { shakeAmount } from './sieveWork';

type MotionPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };

// iOS asks the player for motion access, and only from inside a tap. Other
// browsers either allow it straight away or don't support it at all; dragging
// on screen always works as well.
export async function requestMotion(): Promise<boolean> {
  if (typeof DeviceMotionEvent === 'undefined') return false;
  const { requestPermission } = DeviceMotionEvent as unknown as MotionPermission;
  if (!requestPermission) return true;
  try {
    return (await requestPermission()) === 'granted';
  } catch {
    return false;
  }
}

export function listenForShake(onShake: (amount: number) => void): () => void {
  const handler = (event: DeviceMotionEvent) => {
    const a = event.acceleration;
    if (!a) return;
    const amount = shakeAmount(a.x ?? 0, a.y ?? 0, a.z ?? 0);
    if (amount > 0) onShake(amount);
  };
  window.addEventListener('devicemotion', handler);
  return () => window.removeEventListener('devicemotion', handler);
}
