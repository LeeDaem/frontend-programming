import { useCallback, useEffect, useState, useContext } from 'react'
import { supabase } from '../lib/supabase'
import { SessionContext } from '../contexts/contexts'

// 게시글 조회, 작성, 수정, 삭제(CRUD) 기능을 담당하는 게시판 컴포넌트임
export default function Board() {
  // SessionContext에서 현재 로그인한 사용자 정보를 꺼냄
  const { user } = useContext(SessionContext);
  // 불러온 게시글 목록 배열을 저장함
  const [posts, setPosts] = useState([])
  // 입력 폼의 제목과 본문 내용을 관리함
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  // 현재 수정 중인 게시글의 ID를 저장함 (새 글 작성 모드일 때는 null)
  const [editingId, setEditingId] = useState(null)
  // 게시글 목록을 불러오는 중인지 여부를 나타냄
  const [loading, setLoading] = useState(true)
  // 등록·수정·삭제 요청 처리 중인지 여부를 관리함 (중복 제출 방지용)
  const [busy, setBusy] = useState(false)
  // 에러 메시지와 작업 완료 안내 메시지를 저장함
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  // Supabase의 posts 테이블에서 최신 게시글 최대 50개를 조회하는 비동기 함수임
  const loadPosts = useCallback(async (signal) => {
    setLoading(true)
    setError('')
    try {
      // 생성일 내림차순으로 정렬하여 최대 50건까지 조회 쿼리를 구성함
      let query = supabase.from('posts')
        .select('id, user_id, title, content, created_at')
        .order('created_at', { ascending: false })
        .limit(50)
      // AbortSignal이 전달된 경우 요청 취소 신호를 쿼리에 연결함
      if (signal) query = query.abortSignal(signal)
      const { data, error } = await query
      // 이미 취소된 요청이면 이후 상태 업데이트를 건너뜀
      if (signal?.aborted) return
      if (error) throw error
      // 조회된 게시글 데이터를 상태에 반영함
      setPosts(data)
    } catch (err) {
      // 요청 취소로 인한 중단이 아닐 때만 에러 메시지를 설정함
      if (!signal?.aborted) setError(err instanceof Error ? err.message : '요청 처리 중 오류가 발생했습니다.')
    } finally {
      // 요청이 취소되지 않았을 때만 로딩 상태를 해제함
      if (!signal?.aborted) setLoading(false)
    }
  }, [])

  // 컴포넌트 최초 마운트 시 게시글 목록을 불러오고 언마운트 시 진행 중인 요청을 중단함
  useEffect(() => {
    const controller = new AbortController()
    loadPosts(controller.signal)
    return () => controller.abort()
  }, [loadPosts])

  // 입력 폼과 수정 대상 ID를 초기 상태로 되돌림
  function resetForm() {
    setEditingId(null)
    setTitle('')
    setContent('')
  }

  // 새 글 등록 또는 기존 글 수정을 처리하는 폼 제출 핸들러임
  async function savePost(event) {
    // 폼 제출 시 페이지 새로고침을 방지함
    event.preventDefault()
    // 이미 요청이 진행 중이면 중복 실행을 막음
    if (busy) return
    // 앞뒤 공백을 제거한 제목과 내용 객체를 만듦
    const values = { title: title.trim(), content: content.trim() }
    // 공백만 입력된 경우 에러를 표시하고 중단함
    if (!values.title || !values.content) {
      setError('제목과 내용을 공백 없이 입력하세요.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      // editingId가 있으면 본인 글 수정(update), 없으면 새 글 추가(insert) 쿼리를 생성함
      const query = editingId
        ? supabase.from('posts').update(values)
            .eq('id', editingId).eq('user_id', user.id)
        : supabase.from('posts').insert({ ...values, user_id: user.id })
      // 수정 대상이 없거나 권한 때문에 0행이 되면 single()이 오류를 반환함
      const { error } = await query.select('id').single()
      if (error) throw error
      // 작업 결과 안내 문구를 띄우고 폼을 초기화한 뒤 목록을 다시 불러옴
      setNotice(editingId ? '글을 수정했습니다.' : '글을 등록했습니다.')
      resetForm()
      await loadPosts()
    } catch (err) {
      setError(err instanceof Error ? err.message : '요청 처리 중 오류가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  // 선택한 게시글의 데이터를 입력 폼에 채워 수정 모드로 전환함
  function startEdit(post) {
    setEditingId(post.id)
    setTitle(post.title)
    setContent(post.content)
    setError('')
    setNotice('')
    // 사용자가 바로 수정할 수 있도록 제목 입력창에 포커스를 이동함
    document.getElementById('post-title')?.focus()
  }

  // 확인 창을 거쳐 본인이 작성한 게시글을 삭제함
  async function deletePost(post) {
    // 처리 중이거나 사용자가 삭제 확인 창에서 취소를 누르면 중단함
    if (busy || !window.confirm('이 글을 삭제할까요?')) return
    setBusy(true)
    setError('')
    setNotice('')
    try {
      // 게시글 ID와 작성자 ID가 모두 일치하는 행만 삭제함
      const { error } = await supabase.from('posts').delete()
        .eq('id', post.id).eq('user_id', user.id)
        .select('id').single()
      if (error) throw error
      // 현재 수정 중이던 글을 삭제한 경우 입력 폼도 함께 초기화함
      if (editingId === post.id) resetForm()
      setNotice('글을 삭제했습니다.')
      // 삭제 반영을 위해 게시글 목록을 다시 조회함
      await loadPosts()
    } catch (err) {
      setError(err instanceof Error ? err.message : '요청 처리 중 오류가 발생했습니다.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      {/* 게시글 작성 및 수정 폼 영역임 */}
      <section className="card">
        <h2>{editingId ? '글 수정' : '새 글 쓰기'}</h2>
        <form onSubmit={savePost}>
          {/* 데이터 로딩 중이거나 요청 처리 중일 때 폼 내부 입력 요소를 일괄 비활성화함 */}
          <fieldset disabled={busy || loading}>
            <label htmlFor="post-title">제목</label>
            <input id="post-title" required maxLength={100}
              value={title} onChange={e => setTitle(e.target.value)} />
            <label htmlFor="post-content">내용</label>
            <textarea id="post-content" required maxLength={5000} rows={5}
              value={content} onChange={e => setContent(e.target.value)} />
            <div className="actions">
              <button type="submit">{busy ? '처리 중…' : editingId ? '수정 저장' : '등록'}</button>
              {/* 수정 모드일 때만 취소 버튼을 노출함 */}
              {editingId && <button type="button" onClick={resetForm}>취소</button>}
            </div>
          </fieldset>
        </form>
      </section>

      {/* 에러 및 처리 결과 알림 메시지 영역임 */}
      {error && <p role="alert" className="error">{error}</p>}
      {notice && <p role="status">{notice}</p>}

      {/* 최근 게시글 목록 출력 영역임 */}
      <section aria-label="게시글 목록">
        <div className="topbar">
          <h2>최근 게시글 · 최대 50개</h2>
          <button onClick={() => loadPosts()} disabled={loading || busy}>새로고침</button>
        </div>
        {/* 로딩 상태, 빈 목록, 게시글 리스트 순으로 조건부 렌더링함 */}
        {loading ? <p role="status">불러오는 중…</p> : (
          posts.length === 0 ? <p>아직 게시글이 없습니다.</p> : posts.map(post => (
            <article className="card" key={post.id}>
              <h3>{post.title}</h3>
              {/* 작성자 본인 여부와 한국 시간 형식의 작성 일시를 표시함 */}
              <small>{post.user_id === user.id ? '내 글' : '회원 글'} · {new Date(post.created_at).toLocaleString('ko-KR')}</small>
              <p className="post-content">{post.content}</p>
              {/* 현재 로그인한 사용자가 작성한 글에만 수정·삭제 버튼을 표시함 */}
              {post.user_id === user.id && (
                <div className="actions">
                  <button onClick={() => startEdit(post)} disabled={busy}>수정</button>
                  <button onClick={() => deletePost(post)} disabled={busy}>삭제</button>
                </div>
              )}
            </article>
          ))
        )}
      </section>
    </>
  )
}