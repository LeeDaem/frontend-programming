import { useState, useEffect } from "react";
import { SessionContext } from "./contexts";
import { supabase } from "../lib/supabase";

// 애플리케이션 전역에 사용자 로그인 세션 상태를 공급하는 Provider 컴포넌트임
export default function SessionProvider({ children }) {
  // Supabase에서 받아온 현재 로그인 세션 정보를 저장함 (비로그인 시 null)
  const [session, setSession] = useState(null);
  // 초기 인증 상태 확인(로딩)이 완료되었는지 여부를 관리함
  const [ready, setReady] = useState(false);

  // 세션 객체가 존재하면 내부의 user 정보를 추출하고, 없으면 null을 할당함
  const user = session !== null ? session.user : null;

  useEffect(() => {
    // 컴포넌트 마운트 시 Supabase 인증 상태(로그인, 로그아웃, 토큰 갱신 등) 변경 리스너를 등록함
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      // 인증 상태가 바뀔 때마다 최신 세션 정보로 상태를 업데이트함
      setSession(nextSession);
      // 최초 세션 확인이 끝났음을 표시함
      setReady(true);
    });

    // 컴포넌트가 언마운트될 때 메모리 누수를 방지하기 위해 리스너 구독을 해제함
    return () => subscription.unsubscribe();
  }, []); // 빈 의존성 배열을 전달해 컴포넌트 최초 렌더링 시 1회만 리스너를 등록함

  return (
    // 하위 컴포넌트들이 useContext(SessionContext)를 통해 user와 ready 값에 접근할 수 있도록 감싸줌
    <SessionContext.Provider value={{ user, ready }}>
      {children}
    </SessionContext.Provider>
  );
}