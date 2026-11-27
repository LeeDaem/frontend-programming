import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import SessionProvider from './contexts/providers.jsx'
import './index.css'
import App from './App.jsx'

// HTML의 root 요소에 리액트 앱을 마운트함
createRoot(document.getElementById('root')).render(
  // 앱 전역에서 경로 이동과 URL 감지를 사용할 수 있도록 감쌈
  <BrowserRouter>
    {/* 앱 전체에 Supabase 로그인 세션 상태를 공급함 */}
    <SessionProvider>
      <App />
    </SessionProvider>
  </BrowserRouter>
)