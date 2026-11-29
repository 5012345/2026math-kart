// 교사 화면 잠금: 비밀번호를 맞혀야 교사 콘솔이 시작됨
//  - 같은 탭에서는 새로고침해도 다시 묻지 않음 (수업 중 편의)
//  - 비밀번호는 원문 대신 해시값으로만 저장 (비밀번호를 바꾸려면 README 참고)
//  ※ 학생이 교사 화면에 들어오는 것을 막는 가벼운 잠금이에요. 실제 보안은 Firebase 규칙이 담당해요.

const PASS_HASH = '1vam182'; // = hash('kmr-teacher|' + 비밀번호)
const KEY = 'kmr-teacher-ok';

const h32 = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
export const passHash = (pw) => h32('kmr-teacher|' + pw);

/** 잠금 해제될 때까지 기다림 */
export function teacherUnlock() {
  try { if (sessionStorage.getItem(KEY) === PASS_HASH) { document.body.classList.remove('locked'); return Promise.resolve(); } } catch { /* 저장소 사용 불가 */ }
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'lock-screen';
    wrap.innerHTML = `
      <form class="lock-card" autocomplete="off">
        <div class="lock-icon">🔒</div>
        <h2>교사용 화면</h2>
        <p>비밀번호를 입력해 주세요</p>
        <input id="lock-pw" type="password" inputmode="numeric" maxlength="20" placeholder="••••" aria-label="비밀번호" />
        <div class="lock-msg" id="lock-msg" aria-live="polite"></div>
        <button class="btn blue lock-btn" type="submit">들어가기</button>
        <a class="lock-student" href="play.html">학생이라면 → 선생님 화면의 QR을 찍어 입장하세요</a>
      </form>`;
    document.body.appendChild(wrap);
    const form = wrap.querySelector('form'), input = wrap.querySelector('#lock-pw'), msg = wrap.querySelector('#lock-msg');
    setTimeout(() => input.focus(), 50);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (passHash(input.value.trim()) === PASS_HASH) {
        try { sessionStorage.setItem(KEY, PASS_HASH); } catch { /* 무시 */ }
        wrap.classList.add('ok');
        setTimeout(() => { wrap.remove(); document.body.classList.remove('locked'); resolve(); }, 250);
      } else {
        msg.textContent = '비밀번호가 맞지 않아요';
        input.value = '';
        form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        input.focus();
      }
    });
  });
}
