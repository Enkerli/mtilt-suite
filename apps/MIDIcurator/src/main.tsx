import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './lib/frame'; // the suite's frame around #root, before React fills it
import App from './App';
import '@enkerli/ui/tokens.css';
import '@enkerli/ui/fonts.css';
import '@enkerli/ui/components.css';
import { initTheme } from '@enkerli/ui/theme';
import './App.css';

// Apply the persisted theme choice on load; Display and play in the frame covers what comes after.
initTheme();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
