import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfirmProvider, ToastProvider } from '@rocky/ui'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <ConfirmProvider>
        <App />
      </ConfirmProvider>
    </ToastProvider>
  </StrictMode>,
)
