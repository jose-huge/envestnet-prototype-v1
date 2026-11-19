import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { PrototypeFrame } from './components/PrototypeFrame.tsx'
import { ResizeShowcase } from './showcase/ResizeShowcase.tsx'
import { MotionShowcase } from './showcase/MotionShowcase.tsx'
import { DemosShell } from './showcase/DemosShell.tsx'
import { WireframePage } from './showcase/WireframePage.tsx'
import { WHITELABEL, startWhitelabel } from './lib/whitelabel.ts'

// One build, two sites. The prototype's Vercel project opens the prototype; a second Vercel project built from the
// same repo with VITE_SITE=showcase opens the demos shell at its root. Both deploy from main, so they always match.
const SHOWCASE_SITE = import.meta.env.VITE_SITE === 'showcase'

const params = new URLSearchParams(window.location.search)
// ?embed=1 (or ?toolbar=0): the bare prototype. The presentation toolbar and the responsive demo load it in an iframe.
const bare = params.has('embed') || params.get('toolbar') === '0'

function Root() {
  if (params.has('wireframe')) return <WireframePage /> // the homepage as grey wireframe, for the resize demo's Wireframe look
  if (bare) return <App />
  if (params.has('resize')) return <ResizeShowcase /> // mobile → desktop demo on its own
  if (params.has('motion')) return <MotionShowcase /> // one motion clip on its own, ?motion=<scene>
  if (SHOWCASE_SITE || params.has('demos')) return <DemosShell /> // the shell: menu on the left, demos on the right
  return <PrototypeFrame />
}

if (SHOWCASE_SITE && !bare) document.title = 'Envestnet showcase'
// ?wl=1: generic names in place of Envestnet's brands, here and in any prototype frame (src/lib/whitelabel).
if (WHITELABEL) startWhitelabel(document)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
