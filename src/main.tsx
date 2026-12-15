import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import rawColleagues from '@colegas';
import rawSchedule from '@escala';
import App from './App.tsx';
import { COLLEAGUES_NOT_CHECKED, loadColleagues } from './data/loadColleagues';
import { loadSchedule } from './data/loadSchedule';

const root = document.getElementById('root');
if (!root) {
  throw new Error('Elemento #root não encontrado no index.html.');
}

const schedule = loadSchedule(rawSchedule);
const colleagues = schedule.ok
  ? loadColleagues(rawColleagues, schedule.schedule)
  : COLLEAGUES_NOT_CHECKED;

createRoot(root).render(
  <StrictMode>
    <App schedule={schedule} colleagues={colleagues} />
  </StrictMode>,
);
