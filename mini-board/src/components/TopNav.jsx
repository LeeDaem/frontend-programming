import { useState, useContext } from "react"
import { SessionContext } from "../contexts/contexts"
import { supabase } from '../lib/supabase'
import { useNavigate, Link } from "react-router"

// Supabase 로그아웃을 처리하는 버튼 컴포넌트임
function LogoutButton() {
    // 로그아웃 실패 시 사용자에게 보여줄 에러 메시지를 저장함
    const [error, setError] = useState('')
    // 로그아웃 요청 진행 중 여부를 관리함 (중복 클릭 방지용)
    const [signingOut, setSigningOut] = useState(false)

    // 로그아웃 버튼 클릭 시 실행되는 비동기 함수임
    async function logout() {
        // 이미 로그아웃 요청이 진행 중이면 중복 실행을 막음
        if (signingOut) return
        // 로딩 상태를 켜고 기존 에러 메시지를 초기화함
        setSigningOut(true)
        setError('')
        try {
            // Supabase 서버에 로그아웃을 요청함
            const { error } = await supabase.auth.signOut()
            // 반환된 에러 객체가 있으면 catch 블록으로 예외를 던짐
            if (error) throw error
        } catch (err) {
            // Error 인스턴스면 해당 메시지를, 아니면 기본 안내 문구를 에러 상태에 저장함
            setError(err instanceof Error ? err.message : '요청 처리 중 오류가 발생했습니다.')
        } finally {
            // 성공·실패 여부와 관계없이 로딩 상태를 해제함
            setSigningOut(false)
        }
    }

    return (
        <>
            {/* 요청 중에는 버튼을 비활성화하고 안내 문구를 변경함 */}
            <button onClick={logout} disabled={signingOut}>
                {signingOut ? '로그아웃 중...' : '로그아웃'}
            </button>
            {/* 에러 메시지가 존재할 때만 스크린 리더용 alert 역할과 함께 화면에 출력함 */}
            {error && <p role='alert' className='error'>{error}</p>}
        </>
    )
}

// 모든 화면 상단에 공통으로 노출되는 내비게이션 바 컴포넌트임
function TopNav() {
    // SessionContext에서 현재 사용자 정보(user)와 초기 세션 확인 완료 여부(ready)를 꺼냄
    const { user, ready } = useContext(SessionContext)
    // user 객체가 null이 아니면 로그인된 상태로 판단함
    const isLoggedIn = user !== null;
    // 버튼 클릭 시 코드로 경로를 이동시키기 위한 navigate 함수를 가져옴
    const navigate = useNavigate();

    // 초기 인증 세션 확인이 끝나기 전에는 빈 상단 바만 렌더링해 버튼 깜빡임을 방지함
    if (!ready) return <header className='topbar'></header>

    return (
        <header className='topbar'>
            {/* 로고 제목을 클릭하면 메인 게시판 경로("/")로 이동함 */}
            <Link to="/"><h1>우리반 게시판</h1></Link>

            {/* 로그인된 경우에만 사용자 이메일과 로그아웃 버튼을 상단 바에 표시함 */}
            {isLoggedIn && (
                <div>
                    <span>{user.email}</span>{' '}
                    {/* 계정이 바뀔 때 버튼 내부 상태(error 등)를 초기화하기 위해 user.id를 key로 지정함 */}
                    <LogoutButton key={user.id}></LogoutButton>
                </div>
            )}

            {/* 비로그인 상태일 때는 인증 페이지("/auth")로 이동하는 로그인 버튼을 표시함 */}
            {!isLoggedIn && (
                <div>
                    <button onClick={() => navigate("/auth")}>로그인</button>
                </div>
            )}
        </header>
    )
}

// 다른 파일(App.jsx 등)에서 TopNav 컴포넌트를 불러와 사용할 수 있도록 내보냄
export default TopNav