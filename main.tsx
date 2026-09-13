import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { initSecurityPolicies } from './utils/security.ts';

// Initialize Trusted Types & Security mitigations before mounting
initSecurityPolicies();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
