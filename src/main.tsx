import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { PrototypeFrame } from './components/PrototypeFrame.tsx'
import { ResizeShowcase } from './showcase/ResizeShowcase.tsx'

// The presentation toolbar wraps the prototype in an iframe. The iframe loads this same page with ?embed=1.
const params = new URLSearchParams(window.location.search)
const bare = params.has('embed') || params.get('toolbar') === '0'
// ?resize=1 opens the desktop → mobile presentation (src/showcase/ResizeShowcase).
const resize = params.has('resize')

createRoot(document.getElementById('root')!).render(
  <StrictMode>{resize ? <ResizeShowcase /> : bare ? <App /> : <PrototypeFrame />}</StrictMode>,
)
