// Set VITE_PASSWORDS=false when building to leave the presents out: no
// passwords in the build, and every round goes straight on to the next.
export const PASSWORDS_ENABLED = import.meta.env.VITE_PASSWORDS !== 'false';
