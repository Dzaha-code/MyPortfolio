import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import 'lenis/dist/lenis.css';
import './styles.css';
import './styles/header.css';
import './styles/hero.css';
import './styles/projects.css';
import './styles/about.css';
import './styles/journey.css';
import './styles/contact.css';
import './styles/footer.css';
import './styles/experience.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
