# 바람상점

바람상점은 순수 HTML, CSS, JavaScript(ES 모듈)로 만든 교육용 쇼핑몰입니다. 빌드 단계 없이 정적 파일로 실행할 수 있습니다.

## 실행

Windows PowerShell에서 프로젝트 폴더로 이동한 뒤 서버를 실행합니다.

```powershell
Set-Location 'C:\Users\user\Desktop\vibe\shop'
npm.cmd start
```

브라우저에서 [http://localhost:8080](http://localhost:8080)에 접속합니다. 서버를 종료하려면 터미널에서 `Ctrl+C`를 누릅니다.

## 테스트

```powershell
npm.cmd test
```

## 주요 기능

- `products.json`에서 상품 정보를 불러와 표시
- 상품명 검색 및 검색 초기화
- 장바구니에 상품 추가, 수량 변경, 삭제
- 소계, 배송비, 합계 표시
- 장바구니 저장 및 복원
- Supabase 이메일 로그인 및 회원가입

## 로그인 설정

Supabase 프로젝트 주소와 publishable key를 설정해야 로그인과 회원가입을 사용할 수 있습니다. 설정 방법은 [Supabase 로그인 설정](./docs/supabase-auth-setup.md)을 참고하세요.
