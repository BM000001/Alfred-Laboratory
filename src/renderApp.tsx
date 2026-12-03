import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './app/App';
import { STUDIES_DEMO_BASE } from './storage/namespace';
import Demo from './modules/studies/StudiesDemoEntry';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {import.meta.env.BASE_URL === STUDIES_DEMO_BASE
      ? <Demo />
      : <App />}
  </React.StrictMode>,
);
