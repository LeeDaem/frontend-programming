// Supabase 프로젝트와 통신하기 위한 클라이언트 생성 함수를 불러옴
import { createClient } from '@supabase/supabase-js'

// Vite 환경변수(.env 또는 .env.local)에서 Supabase 프로젝트 주소와 공개 키를 읽어옴
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// 필수 환경변수 중 하나라도 누락된 경우 앱 실행 초기에 명확한 에러를 발생시켜 설정 누락을 알림
if (!url || !key) {
  throw new Error('.env.local에 Supabase URL과 publishable key를 설정하세요.')
}

// 검증된 URL과 키를 바탕으로 Supabase 클라이언트 인스턴스를 생성해 외부에서 사용할 수 있도록 내보냄
export const supabase = createClient(url, key)