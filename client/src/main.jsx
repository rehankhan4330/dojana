import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/bricolage-grotesque/latin-800.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import './styles/index.css';
import App from './App.jsx';
import { prewarm } from './lib/api.js';
import { captureAttribution } from './lib/attribution.js';
import { initInflate } from './lib/inflate.js';

// Wake the (possibly sleeping) backend as early as possible.
prewarm();
captureAttribution();

// Static crawler fallbacks are replaced by per-route React metadata.
document.querySelectorAll('head [data-static]').forEach((n) => n.remove());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

initInflate();
