import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const originalWarn = console.warn;
const originalError = console.error;

console.warn = function(...args) {
  const msg = String(args[0] || '');
  if (msg.includes('WebGLRenderer') || msg.includes('WebGL') || msg.includes('context')) {
    return;
  }
  originalWarn.apply(console, args);
};

console.error = function(...args) {
  const msg = String(args[0] || '');
  if (msg.includes('WebGLRenderer') || msg.includes('WebGL') || msg.includes('context')) {
    return;
  }
  originalError.apply(console, args);
};

window.addEventListener('error', (event) => {
  if (String(event.message).includes('WebGL')) {
    event.preventDefault();
  }
}, true);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
