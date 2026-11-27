import { useState, useContext } from 'react'
import { supabase } from '../lib/supabase'
import { useNavigate } from 'react-router'
import { SessionContext } from '../contexts/contexts'

// 로그인과 회원가입 폼을 전환하며 처리하는 인증 컴포넌트임
export default function AuthForm() {
  // 현재 폼이 로그인('login') 모드인지 회원가입('signup') 모드인지 관리함
  const [mode, setMode] = useState('login')
  // 입력 폼의 이메일과 비밀번호 값을 저장함
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  // 인증 요청이 진행 중인지 여부를 나타냄 (중복 제출 방지용)
  const [busy, setBusy] = useState(false)
  // 이메일 인증 안내 등 일반 상태 메시지를 저장함
  const [message, setMessage] = useState('')
  // 인증 실패 시 사용자에게 보여줄 에러 메시지를 저장함
  const [error, setError] = useState('')
  // 방금 폼 제출로 로그인에 성공했는지 추적해 '이미 로그인 되어있습니다' 문구 깜빡임을 방지함
  const [justLoggedIn, setJustLoggedIn] = useState(false)

  // 현재 회원가입 모드인지 여부를 불리언으로 계산함
  const isSignup = mode === 'signup'
  // 로그인 성공 후 메인 게시판("/")으로 이동시키기 위한 navigate 함수를 가져옴
  const navigate = useNavigate()
  // SessionContext에서 현재 로그인한 사용자 정보를 꺼냄
  const { user } = useContext(SessionContext)

  // 로그인 또는 회원가입 폼 제출 시 실행되는 비동기 핸들러임
  async function handleSubmit(event) {
    // 폼 제출 시 페이지 새로고침을 방지함
    event.preventDefault()
    // 이미 요청이 진행 중이면 중복 실행을 막음
    if (busy) return
    // 로딩 상태를 켜고 기존 에러 및 안내 메시지를 초기화함
    setBusy(true)
    setError('')
    setMessage('')
    try {
      // 앞뒤 공백을 제거한 이메일과 비밀번호로 인증 자격 증명 객체를 구성함
      const credentials = { email: email.trim(), password }
      if (isSignup) {
        // 회원가입 모드일 때 Supabase에 신규 계정 등록을 요청함
        const { data, error } = await supabase.auth.signUp({
          ...credentials,
          options: { emailRedirectTo: window.location.origin },
        })
        if (error) throw error
        if (!data.session) {
          // 이메일 인증 확인이 필요한 경우 이동하지 않고 안내 문구만 표시함
          setMessage('가입을 요청했습니다. 이메일의 인증 링크를 확인하세요. 기존 계정이라면 로그인하세요.')
        } else {
          // 이메일 인증 없이 즉시 세션이 발급된 경우 메인 게시판으로 이동함
          setJustLoggedIn(true)
          navigate('/', { replace: true })
        }
      } else {
        // 로그인 모드일 때 이메일과 비밀번호로 로그인을 요청함
        const { error } = await supabase.auth.signInWithPassword(credentials)
        if (error) throw error
        // 로그인 성공 시 메인 게시판("/")으로 이동함
        setJustLoggedIn(true)
        navigate('/', { replace: true })
      }
      // 보안을 위해 요청 완료 후 비밀번호 입력칸을 비움
      setPassword('')
    } catch (err) {
      // Error 인스턴스면 해당 메시지를, 아니면 기본 안내 문구를 에러 상태에 저장함
      setError(err instanceof Error ? err.message : '요청 처리 중 오류가 발생했습니다.')
    } finally {
      // 성공·실패 여부와 관계없이 로딩 상태를 해제함
      setBusy(false)
    }
  }

  // 로그인 모드와 회원가입 모드를 서로 전환하고 입력 메시지와 비밀번호를 초기화함
  function switchMode() {
    setMode(isSignup ? 'login' : 'signup')
    setMessage('')
    setError('')
    setPassword('')
  }

  // 이미 로그인된 상태로 "/auth" 경로에 직접 접근한 경우 안내 문구만 출력함
  if (user && !justLoggedIn) return <div>이미 로그인 되어있습니다</div>

  return (
    <section className="card auth">
      {/* 현재 모드에 맞춰 제목을 분기 출력함 */}
      <h2>{isSignup ? '회원가입' : '로그인'}</h2>
      <p>게시판은 로그인한 회원만 이용할 수 있습니다.</p>
      <form onSubmit={handleSubmit}>
        {/* 요청이 진행 중일 때 폼 내부 입력 요소와 제출 버튼을 일괄 비활성화함 */}
        <fieldset disabled={busy}>
          <label>이메일
            <input type="email" autoComplete="email" required
              value={email} onChange={e => setEmail(e.target.value)} />
          </label>
          <label>비밀번호
            <input type="password" required minLength={8}
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password} onChange={e => setPassword(e.target.value)} />
          </label>
          <small>실습에서는 8자 이상 사용합니다.</small>
          {/* 요청 상태와 현재 모드에 따라 버튼 문구를 변경함 */}
          <button type="submit">{busy ? '처리 중…' : isSignup ? '가입하기' : '로그인'}</button>
        </fieldset>
      </form>
      {/* 에러 메시지와 일반 안내 메시지가 있을 때 각각 화면에 출력함 */}
      {error && <p role="alert" className="error">{error}</p>}
      {message && <p role="status">{message}</p>}
      {/* 로그인과 회원가입 폼을 전환하는 보조 버튼임 */}
      <button type="button" onClick={switchMode} disabled={busy}>
        {isSignup ? '이미 계정이 있어요 → 로그인' : '처음이에요 → 회원가입'}
      </button>
    </section>
  )
}