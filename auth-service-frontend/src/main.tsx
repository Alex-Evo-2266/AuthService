import { StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { Spin } from 'antd'
import './index.css'
import App from './App.tsx'
import { initI18n } from './i18n'

// Интерфейс рендерится только после загрузки переводов с AuthService,
// чтобы не отображать ключи переводов при первоначальной загрузке.
initI18n().finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Suspense fallback={<Spin size="large" style={{ display: "block", margin: "100px auto" }} />}>
        <App />
      </Suspense>
    </StrictMode>,
  )
})
