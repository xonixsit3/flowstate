import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const originalWarn = console.warn;
const originalError = console.error;

console.warn = function(...args) {
  if (args[0]?.includes?.('WebGLRenderer') || args[0]?.includes?.('WebGL')) {
    return;
  }
  originalWarn.apply(console, args);
};

console.error = function(...args) {
  if (args[0]?.includes?.('WebGLRenderer') || args[0]?.includes?.('WebGL')) {
    return;
  }
  originalError.apply(console, args);
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
