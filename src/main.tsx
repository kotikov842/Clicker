import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from '@/app/App';
import { useGameStore } from '@/store/useGameStore';
import { useShellStore } from '@/store/useShellStore';
import '@/styles/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if (typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__store = useGameStore;
  (window as unknown as Record<string, unknown>).__shellStore = useShellStore;
}
