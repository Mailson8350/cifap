import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { tenantService } from './lib/api/tenantService'
import api from './lib/api/api'

async function bootstrap() {
  try {
    const host = window.location.host
    const res = await tenantService.resolve(host)
    if (res?.found && res.institution?.id) {
      localStorage.setItem('activeInstitutionId', JSON.stringify(res.institution.id))
      api.defaults.headers.common['X-Institution-Id'] = String(res.institution.id)
    }
  } catch {}
}

await bootstrap()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
