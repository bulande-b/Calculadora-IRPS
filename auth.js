/* ============================================================
   auth.js — Sistema de Autenticação Partilhado e Dinâmico
   ------------------------------------------------------------
   Ficheiro partilhado para inicialização do Firebase Auth,
   injeção dinâmica do CSS/HTML do modal de autenticação e
   gestão de estado do utilizador em todas as páginas secundárias.
   ============================================================ */

const firebaseConfig = {
  apiKey:            "AIzaSyB5PES16nXhcpjeW2DPe-f34AXooZXOHFs",
  authDomain:        "irps-calculator.firebaseapp.com",
  projectId:         "irps-calculator",
  storageBucket:     "irps-calculator.firebasestorage.app",
  messagingSenderId: "576208762259",
  appId:             "1:576208762259:web:00ca580cc67212eb912466",
  measurementId:     "G-664S36J27P"
};

const AUTH_I18N = {
  pt: {
    login: "Entrar",
    signup: "Criar conta",
    logout: "Sair",
    emailLabel: "Email",
    passLabel: "Palavra-passe",
    orDivider: "ou",
    google: "Continuar com Google",
    titleLogin: "Entrar na sua conta",
    titleSignup: "Criar a sua conta",
    subLogin: "Aceda para guardar os seus cálculos.",
    subSignup: "Crie uma conta gratuita em segundos.",
    btnLogin: "Entrar",
    btnSignup: "Criar conta",
    okSignup: "Conta criada com sucesso!",
    notConfig: "O login ainda não está configurado. É necessário colar as chaves do Firebase no código (instruções incluídas).",
    errEmail: "Email inválido.",
    errWeak: "A palavra-passe deve ter pelo menos 6 caracteres.",
    errInUse: "Este email já tem conta. Tente entrar.",
    errCred: "Email ou palavra-passe incorretos.",
    errPopup: "Janela do Google fechada antes de concluir.",
    errGeneric: "Ocorreu um erro. Tente novamente."
  },
  en: {
    login: "Log in",
    signup: "Sign up",
    logout: "Log out",
    emailLabel: "Email",
    passLabel: "Password",
    orDivider: "or",
    google: "Continue with Google",
    titleLogin: "Log in to your account",
    titleSignup: "Create your account",
    subLogin: "Sign in to save your calculations.",
    subSignup: "Create a free account in seconds.",
    btnLogin: "Log in",
    btnSignup: "Create account",
    okSignup: "Account created successfully!",
    notConfig: "Login is not configured yet. The Firebase keys must be pasted into the code (instructions included).",
    errEmail: "Invalid email.",
    errWeak: "Password must be at least 6 characters.",
    errInUse: "This email already has an account. Try logging in.",
    errCred: "Incorrect email or password.",
    errPopup: "Google window closed before finishing.",
    errGeneric: "Something went wrong. Please try again."
  }
};

let auth = null, authReady = false;
let authMode = 'login';

function getLang() {
  if (typeof lang !== 'undefined' && ['pt', 'en'].includes(lang)) {
    return lang;
  }
  const htmlLang = document.documentElement.lang || 'pt';
  return htmlLang.startsWith('en') ? 'en' : 'pt';
}

/* ---------- Inicialização do Firebase ---------- */
try {
  if (typeof firebase !== 'undefined') {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }
    auth = firebase.auth();
    authReady = true;
    auth.onAuthStateChanged(u => renderUser(u));
  }
} catch (e) {
  console.error("Erro ao inicializar o Firebase no auth.js:", e);
  authReady = false;
}

/* ---------- Gestão de Interface de Utilizador ---------- */
function renderUser(u) {
  const box = document.getElementById('userBox');
  const btn = document.getElementById('loginBtn');
  if (!box || !btn) return;
  
  if (u) {
    btn.style.display = 'none';
    box.style.display = 'flex';
    const name = u.displayName || u.email || '';
    const unameEl = document.getElementById('uname');
    if (unameEl) unameEl.textContent = name;
    const avatarEl = document.getElementById('avatar');
    if (avatarEl) avatarEl.textContent = (name.trim()[0] || 'U').toUpperCase();
  } else {
    btn.style.display = '';
    box.style.display = 'none';
  }
}

/* ---------- Injeção Dinâmica do Modal HTML/CSS ---------- */
function injectAuthUI() {
  // 1) Injetar CSS
  const css = `
    .overlay {
      position: fixed; inset: 0; background: rgba(12,31,23,.58); backdrop-filter: blur(3px);
      display: none; align-items: center; justify-content: center; z-index: 50; padding: 20px;
    }
    .overlay.show { display: flex; }
    .modal {
      background: var(--paper); border-radius: 20px; width: 100%; max-width: 392px;
      box-shadow: 0 40px 80px -30px rgba(0,0,0,.6); overflow: hidden;
      animation: pop .25s cubic-bezier(.2,.7,.2,1);
    }
    @keyframes pop { from { opacity: 0; transform: translateY(16px) scale(.97); } to { opacity: 1; transform: none; } }
    .modal-head { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px 0; }
    .modal-head .x { background: none; border: none; font-size: 1.5rem; cursor: pointer; color: var(--ink); opacity: .4; line-height: 1; }
    .modal-head .x:hover { opacity: 1; }
    .modal-body { padding: 8px 24px 26px; }
    .auth-tabs { display: flex; gap: 4px; background: var(--paper-2); border-radius: 11px; padding: 4px; margin-bottom: 20px; }
    .auth-tabs button { flex: 1; border: none; background: none; cursor: pointer; font-family: 'Spline Sans', sans-serif; font-weight: 600; font-size: .9rem; padding: 9px 0; border-radius: 8px; color: var(--ink); opacity: .55; }
    .auth-tabs button.on { background: #fff; opacity: 1; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .modal h3 { font-family: 'Bricolage Grotesque', sans-serif; font-weight: 800; font-size: 1.3rem; letter-spacing: -.02em; margin-bottom: 4px; }
    .modal .msub { font-size: .88rem; opacity: .6; margin-bottom: 18px; }
    .auth-field { margin-bottom: 13px; }
    .auth-field label { display: block; font-size: .82rem; font-weight: 500; margin-bottom: 5px; }
    .auth-field input { width: 100%; font-family: 'Spline Sans', sans-serif; font-size: .98rem; padding: 12px 13px; border: 1px solid var(--line); border-radius: 10px; background: #fff; color: var(--ink); }
    .auth-field input:focus { outline: none; border-color: var(--moss); box-shadow: 0 0 0 3px rgba(47,107,76,.15); }
    .btn-primary {
      width: 100%; font-family: 'Spline Sans', sans-serif; font-weight: 600; font-size: .96rem; cursor: pointer;
      background: var(--moss); color: #fff; border: none; padding: 13px; border-radius: 11px; margin-top: 5px; transition: .15s;
    }
    .btn-primary:hover { background: var(--pine); }
    .btn-primary:disabled { opacity: .55; cursor: default; }
    .divider { display: flex; align-items: center; gap: 12px; margin: 18px 0; font-size: .8rem; opacity: .5; }
    .divider::before, .divider::after { content: ""; flex: 1; height: 1px; background: var(--line); }
    .btn-google {
      width: 100%; display: flex; align-items: center; justify-content: center; gap: 10px;
      font-family: 'Spline Sans', sans-serif; font-weight: 600; font-size: .94rem; cursor: pointer;
      background: #fff; color: var(--ink); border: 1px solid var(--line); padding: 12px; border-radius: 11px; transition: .15s;
    }
    .btn-google:hover { border-color: var(--moss); background: #fbfaf5; }
    .auth-msg { font-size: .84rem; margin-top: 13px; padding: 10px 12px; border-radius: 9px; display: none; }
    .auth-msg.err { display: block; background: rgba(187,74,37,.1); color: var(--clay); }
    .auth-msg.ok { display: block; background: rgba(47,107,76,.12); color: var(--moss); }
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // 2) Injetar HTML
  if (!document.getElementById('overlay')) {
    const overlay = document.createElement('div');
    overlay.id = 'overlay';
    overlay.className = 'overlay';
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-head">
          <span></span>
          <button class="x" onclick="closeAuth()">×</button>
        </div>
        <div class="modal-body">
          <div class="auth-tabs">
            <button id="tabLogin" class="on" onclick="switchTab('login')">Entrar</button>
            <button id="tabSignup" onclick="switchTab('signup')">Criar conta</button>
          </div>
          <h3 id="authTitle">Entrar na sua conta</h3>
          <p class="msub" id="authSub">Aceda para guardar os seus cálculos.</p>

          <div class="auth-field">
            <label for="authEmail">Email</label>
            <input id="authEmail" type="email" autocomplete="email" placeholder="nome@exemplo.com">
          </div>
          <div class="auth-field">
            <label for="authPass">Palavra-passe</label>
            <input id="authPass" type="password" autocomplete="current-password" placeholder="••••••••">
          </div>
          <button class="btn-primary" id="authSubmit" onclick="submitAuth()">Entrar</button>

          <div class="divider"><span>ou</span></div>

          <button class="btn-google" onclick="googleAuth()">
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.6 2.4 30.2 0 24 0 14.6 0 6.4 5.4 2.5 13.3l7.9 6.1C12.3 13.2 17.6 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9.1h12.4c-.5 2.9-2.1 5.3-4.6 7l7.1 5.5c4.2-3.9 6.6-9.6 6.6-17z"/>
              <path fill="#FBBC05" d="M10.4 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.5 10.7l7.9-6.1z"/>
              <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.1-5.5c-2 1.3-4.6 2.1-8.8 2.1-6.4 0-11.7-3.7-13.6-9.9l-7.9 6.1C6.4 42.6 14.6 48 24 48z"/>
            </svg>
            <span>Continuar com Google</span>
          </button>

          <div class="auth-msg" id="authMsg"></div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', e => {
      if (e.target.id === 'overlay') window.closeAuth();
    });
  }

  // 3) Associar listeners
  const passEl = document.getElementById('authPass');
  if (passEl) {
    passEl.addEventListener('keydown', e => {
      if (e.key === 'Enter') window.submitAuth();
    });
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.onclick = () => {
      if (auth) auth.signOut();
    };
  }

  // 4) Traduzir modal inicialmente
  translateModal(getLang());
  
  // 5) Sincronizar o utilizador atual (caso o Firebase já tenha carregado)
  if (auth) {
    renderUser(auth.currentUser);
  }
}

function translateModal(l) {
  const t = AUTH_I18N[l];
  const tabLogin = document.getElementById('tabLogin');
  if (tabLogin) tabLogin.textContent = t.login;
  const tabSignup = document.getElementById('tabSignup');
  if (tabSignup) tabSignup.textContent = t.signup;
  
  const emailLbl = document.querySelector('label[for="authEmail"]');
  if (emailLbl) emailLbl.textContent = t.emailLabel;
  const passLbl = document.querySelector('label[for="authPass"]');
  if (passLbl) passLbl.textContent = t.passLabel;
  
  const dividerSpan = document.querySelector('.divider span');
  if (dividerSpan) dividerSpan.textContent = t.orDivider;
  const googleBtnSpan = document.querySelector('.btn-google span');
  if (googleBtnSpan) googleBtnSpan.textContent = t.google;
  
  window.refreshAuthText();
}

/* ---------- Funções Globais de Autenticação ---------- */
window.openAuth = (mode) => {
  window.switchTab(mode || 'login');
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.classList.add('show');
};

window.closeAuth = () => {
  const overlay = document.getElementById('overlay');
  if (overlay) overlay.classList.remove('show');
  const msg = document.getElementById('authMsg');
  if (msg) msg.className = 'auth-msg';
  const email = document.getElementById('authEmail');
  if (email) email.value = '';
  const pass = document.getElementById('authPass');
  if (pass) pass.value = '';
};

window.switchTab = (mode) => {
  authMode = mode;
  const tabLogin = document.getElementById('tabLogin');
  if (tabLogin) tabLogin.classList.toggle('on', mode === 'login');
  const tabSignup = document.getElementById('tabSignup');
  if (tabSignup) tabSignup.classList.toggle('on', mode === 'signup');
  const msg = document.getElementById('authMsg');
  if (msg) msg.className = 'auth-msg';
  window.refreshAuthText();
};

window.refreshAuthText = () => {
  const l = getLang();
  const t = AUTH_I18N[l];
  const authTitle = document.getElementById('authTitle');
  if (authTitle) authTitle.textContent = authMode === 'login' ? t.titleLogin : t.titleSignup;
  const authSub = document.getElementById('authSub');
  if (authSub) authSub.textContent = authMode === 'login' ? t.subLogin : t.subSignup;
  const authSubmit = document.getElementById('authSubmit');
  if (authSubmit) authSubmit.textContent = authMode === 'login' ? t.btnLogin : t.btnSignup;
  const authPass = document.getElementById('authPass');
  if (authPass) authPass.autocomplete = authMode === 'login' ? 'current-password' : 'new-password';
};

function showMsg(text, type) {
  const m = document.getElementById('authMsg');
  if (m) {
    m.textContent = text;
    m.className = 'auth-msg ' + type;
  }
}

function mapError(code) {
  const l = getLang();
  const t = AUTH_I18N[l];
  if (code === 'auth/invalid-email') return t.errEmail;
  if (code === 'auth/weak-password' || code === 'auth/missing-password') return t.errWeak;
  if (code === 'auth/email-already-in-use') return t.errInUse;
  if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(code)) return t.errCred;
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return t.errPopup;
  return t.errGeneric;
}

window.submitAuth = () => {
  const l = getLang();
  const t = AUTH_I18N[l];
  if (!authReady) { showMsg(t.notConfig, 'err'); return; }
  
  const emailEl = document.getElementById('authEmail');
  const passEl = document.getElementById('authPass');
  const email = emailEl ? emailEl.value.trim() : '';
  const pass = passEl ? passEl.value : '';
  
  if (!email || !pass) { showMsg(t.errGeneric, 'err'); return; }
  
  const btn = document.getElementById('authSubmit');
  if (btn) btn.disabled = true;
  const done = () => { if (btn) btn.disabled = false; };
  
  const op = authMode === 'login'
    ? auth.signInWithEmailAndPassword(email, pass)
    : auth.createUserWithEmailAndPassword(email, pass);
    
  op.then(() => {
    done();
    if (authMode === 'signup') {
      showMsg(t.okSignup, 'ok');
      setTimeout(window.closeAuth, 900);
    } else {
      window.closeAuth();
    }
  }).catch(err => {
    done();
    showMsg(mapError(err.code), 'err');
  });
};

window.googleAuth = () => {
  const l = getLang();
  const t = AUTH_I18N[l];
  if (!authReady) { showMsg(t.notConfig, 'err'); return; }
  
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider)
    .then(() => window.closeAuth())
    .catch(err => showMsg(mapError(err.code), 'err'));
};

window.authSetLang = (l) => {
  translateModal(l);
};

/* ---------- Inicialização automática na carga do DOM ---------- */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectAuthUI);
} else {
  injectAuthUI();
}
