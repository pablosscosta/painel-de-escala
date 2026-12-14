import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import rawSchedule from '@escala';
import App from './App.tsx';
import { loadSchedule } from './data/loadSchedule';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Elemento #root não encontrado no index.html.');
}

createRoot(root).render(
  <StrictMode>
    <App schedule={loadSchedule(rawSchedule)} />
  </StrictMode>,
);
