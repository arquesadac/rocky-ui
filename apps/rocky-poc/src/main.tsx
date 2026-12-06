import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfirmProvider, ThemeProvider, TooltipProvider } from '@rocky/ui'
import { RockyProvider } from './store'
import { IdeasTagsProvider } from './ideas'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="dark" storageKey="rocky-poc-theme">
      <TooltipProvider>
        <ConfirmProvider>
          <IdeasTagsProvider>
            <RockyProvider>
              <App />
            </RockyProvider>
          </IdeasTagsProvider>
        </ConfirmProvider>
      </TooltipProvider>
    </ThemeProvider>
  </StrictMode>,
)
