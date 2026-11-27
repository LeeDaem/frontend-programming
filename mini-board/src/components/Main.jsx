import { useContext } from 'react'
import Board from './Board'
import { SessionContext } from '../contexts/contexts'

// 로그인 상태에 따라 게시판 또는 로그인 안내 문구를 렌더링하는 컴포넌트임
export default function Main() {
  // SessionContext에서 현재 사용자 정보(user)와 초기 세션 확인 완료 여부(ready)를 꺼냄
  const { user, ready } = useContext(SessionContext)
  // user 객체가 null이 아니면 로그인된 상태로 판단함
  const isLoggedIn = user !== null

  // 초기 인증 세션 확인이 끝나기 전에는 안내 문구만 표시함
  if (!ready) return <main><p role="status">로그인 상태 확인 중...</p></main>

  return (
    <main>
      {/* 로그인 여부에 따라 게시판(Board) 또는 로그인 안내 문구를 분기 렌더링함 */}
      {isLoggedIn
        ? <Board key={user.id} />
        : <p>로그인 하세요</p>}
    </main>
  )
}