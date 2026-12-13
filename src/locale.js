// Both the pre-renderer and the browser bundle use the same Vite mode.
export const en = import.meta.env.MODE === 'english';
export const root = en ? '../' : './';
