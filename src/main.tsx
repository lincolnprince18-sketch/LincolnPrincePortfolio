import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/archivo/standard.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/sections.css'
import { App } from './App'
import { ErrorBoundary } from './components/ui/ErrorBoundary'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallback={<p className="crash">Something went wrong while loading. Please refresh the page.</p>}>
      <App />
    </ErrorBoundary>
  </StrictMode>,
)
