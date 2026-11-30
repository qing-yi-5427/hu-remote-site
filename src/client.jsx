import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './main.jsx';

const root = document.getElementById('root');
if (root.hasChildNodes()) {
  hydrateRoot(root, <App />);
} else {
  createRoot(root).render(<App />);
}
