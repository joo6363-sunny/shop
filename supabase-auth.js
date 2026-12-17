import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from './supabase-config.js';

let clientPromise;

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_URL.trim() && SUPABASE_PUBLISHABLE_KEY.trim());
}

export async function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new Error('먼저 Supabase 프로젝트 주소와 공개용 키를 설정해 주세요.');
  }

  if (!clientPromise) {
    clientPromise = import('https://esm.sh/@supabase/supabase-js@2.120.1?bundle')
      .then(({ createClient }) => createClient(
        SUPABASE_URL.trim(),
        SUPABASE_PUBLISHABLE_KEY.trim(),
        {
          auth: {
            autoRefreshToken: true,
            detectSessionInUrl: true,
            persistSession: true,
          },
        }
      ))
      .catch((error) => {
        clientPromise = null;
        throw new Error(`Supabase 인증 도구를 불러오지 못했습니다: ${error.message}`);
      });
  }

  return clientPromise;
}
