import { Routes, Route } from 'react-router'
import Main from './components/Main'
import AuthForm from './components/AuthForm'
import TopNav from './components/TopNav'

// 공통 상단 내비게이션과 경로별 화면을 조립하는 최상위 앱 컴포넌트임
export default function App() {
  return (
    <>
      {/* 모든 화면 상단에 한 번만 노출되는 내비게이션 바임 */}
      <TopNav />
      {/* 현재 URL 경로에 맞는 컴포넌트를 선택해 렌더링함 */}
      <Routes>
        <Route path="/" element={<Main />} />
        <Route path="/auth" element={<AuthForm />} />
      </Routes>
    </>
  )
}