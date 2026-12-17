const loginForm = document.querySelector('#login-form');
const loginMessage = document.querySelector('#login-message');

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loginMessage.textContent = '로그인 기능은 아직 연결되지 않았어요.';
});
