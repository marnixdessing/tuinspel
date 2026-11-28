import { shakeAmount } from './sieveWork';

type MotionPermission = { requestPermission?: () => Promise<'granted' | 'denied'> };

// iOS asks the player for motion access, and only from inside a tap. Other
// browsers either allow it straight away or don't support it at all; dragging
// on screen always works as well.
export async function requestMotion(): Promise<void> {
  if (typeof DeviceMotionEvent === 'undefined') return;
  const { requestPermission } = DeviceMotionEvent as unknown as MotionPermission;
  if (!requestPermission) return;
  try {
    await requestPermission();
  } catch {
    // Denied or not allowed here; dragging still works.
  }
}

export function listenForShake(onShake: (amount: number) => void): () => void {
  // Some devices only report acceleration including gravity. For those,
  // gravity is estimated with a slow moving average and taken out.
  const gravity = { x: 0, y: 0, z: 0 };
  const handler = (event: DeviceMotionEvent) => {
    let { x, y, z } = { x: event.acceleration?.x, y: event.acceleration?.y, z: event.acceleration?.z };
    if (x == null || y == null || z == null) {
      const g = event.accelerationIncludingGravity;
      if (g?.x == null || g.y == null || g.z == null) return;
      gravity.x = gravity.x * 0.9 + g.x * 0.1;
      gravity.y = gravity.y * 0.9 + g.y * 0.1;
      gravity.z = gravity.z * 0.9 + g.z * 0.1;
      x = g.x - gravity.x;
      y = g.y - gravity.y;
      z = g.z - gravity.z;
    }
    const amount = shakeAmount(x, y, z);
    if (amount > 0) onShake(amount);
  };
  window.addEventListener('devicemotion', handler);
  return () => window.removeEventListener('devicemotion', handler);
}
