import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfirmProvider, ThemeProvider, TooltipProvider } from '@rocky/ui'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark">
      <TooltipProvider>
        <ConfirmProvider>
          <App />
        </ConfirmProvider>
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>,
)
