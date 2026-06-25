import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { MentorProvider } from './components/MentorContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MentorProvider>
      <App />
    </MentorProvider>
  </StrictMode>,
);

