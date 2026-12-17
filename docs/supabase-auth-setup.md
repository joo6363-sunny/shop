# Supabase 로그인 설정

바람상점은 로그인과 회원가입에 Supabase Auth를 사용합니다. 계정과 비밀번호는 Supabase가 관리하며, 이 사이트는 비밀번호를 직접 저장하지 않습니다.

## 1. Supabase 프로젝트 만들기

Supabase에서 프로젝트를 만든 다음 프로젝트 설정의 API 화면에서 다음 값을 확인합니다.

- Project URL
- Publishable key (또는 기존 anon public key)

## 2. 사이트 설정값 입력하기

`supabase-config.js`에 위 두 값을 입력합니다.

```js
export const SUPABASE_URL = 'https://프로젝트주소.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_공개용키';
```

publishable key는 브라우저에 공개되는 값입니다. `service_role` 키나 데이터베이스 비밀번호는 절대 여기에 넣지 마세요.

## 3. 이메일 인증 주소 설정하기

Supabase 대시보드의 Authentication URL Configuration에서 다음 주소를 설정합니다.

- Site URL: `https://joo6363-sunny.github.io/shop/`
- Redirect URL 추가:
  - `https://joo6363-sunny.github.io/shop/`
  - `http://localhost:8080/`
  - `http://127.0.0.1:8080/`

Authentication의 이메일 로그인 공급자를 켜 두세요. 이메일 인증이 켜져 있으면 회원가입 후 받은 메일의 인증 링크를 눌러야 로그인할 수 있습니다.

## 4. 실행하기

PowerShell에서 프로젝트 폴더로 이동해 사이트를 실행합니다.

```powershell
npm.cmd start
```

그다음 `http://localhost:8080`을 엽니다. `file://` 주소에서는 모듈과 인증 리다이렉트가 제대로 동작하지 않을 수 있습니다.

GitHub Pages에 로그인 기능을 공개하려면 설정한 `supabase-config.js`도 함께 배포해야 합니다. 이 파일에는 공개용 키만 넣고, 비밀 키는 넣지 마세요.
