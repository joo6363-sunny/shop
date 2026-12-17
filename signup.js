const signupForm = document.querySelector('#signup-form');
const signupPassword = document.querySelector('#signup-password');
const signupPasswordConfirm = document.querySelector('#signup-password-confirm');
const signupMessage = document.querySelector('#signup-message');

signupForm.addEventListener('submit', (event) => {
  event.preventDefault();

  if (signupPassword.value !== signupPasswordConfirm.value) {
    signupMessage.textContent = '비밀번호가 서로 달라요. 다시 확인해 주세요.';
    signupPasswordConfirm.focus();
    return;
  }

  signupMessage.textContent = '회원가입 기능은 아직 연결되지 않았어요.';
});
