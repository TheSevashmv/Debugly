const usesCounterEl = document.getElementById('uses-counter');

const MAX_USES = 5;
const COOLDOWN_MS = 24 * 60 * 60 * 1000;

let usesLeft = localStorage.getItem('usesLeft');
let resetAt = localStorage.getItem('resetAt');

if (usesLeft === null) {
  usesLeft = MAX_USES;
  localStorage.setItem('usesLeft', usesLeft);
} else {
  usesLeft = parseInt(usesLeft);
}

if (resetAt !== null && Date.now() >= parseInt(resetAt)) {
  usesLeft = MAX_USES;
  localStorage.setItem('usesLeft', usesLeft);
  localStorage.removeItem('resetAt');
  resetAt = null;
}

if (usesLeft <= 0 && localStorage.getItem('resetAt') === null) {
  localStorage.setItem('resetAt', Date.now() + COOLDOWN_MS);
}

let countdownInterval = null;

const paywallEl = document.getElementById('paywall');
const paywallMsgEl = document.getElementById('paywall-msg');
const paywallPremiumBtn = document.getElementById('paywall-premium-btn');
const paywallWaitBtn = document.getElementById('paywall-wait-btn');

function mostrarMuroDePago() {
  paywallEl.classList.remove('hidden');
}

function ocultarMuroDePago() {
  paywallEl.classList.add('hidden');
}

paywallPremiumBtn.addEventListener('click', () => {
  alert('Acá va tu link de pago cuando lo tengas listo 💳');
});

paywallWaitBtn.addEventListener('click', () => {
  ocultarMuroDePago();
});

function actualizarContador() {
  if (usesLeft > 0) {
    usesCounterEl.textContent = `Análisis gratis restantes: ${usesLeft}`;
    return;
  }

  if (countdownInterval) clearInterval(countdownInterval);

  countdownInterval = setInterval(() => {
    const guardado = localStorage.getItem('resetAt');
    const restante = guardado ? parseInt(guardado) - Date.now() : 0;

    if (restante <= 0) {
      usesLeft = MAX_USES;
      localStorage.setItem('usesLeft', usesLeft);
      localStorage.removeItem('resetAt');
      clearInterval(countdownInterval);
      actualizarContador();
      return;
    }

    const horas = Math.floor(restante / (1000 * 60 * 60));
    const minutos = Math.floor((restante % (1000 * 60 * 60)) / (1000 * 60));
    const segundos = Math.floor((restante % (1000 * 60)) / 1000);

    usesCounterEl.textContent = `Sin análisis gratis. Vuelven en ${horas}h ${minutos}m ${segundos}s`;
    paywallMsgEl.textContent = `Vuelven en ${horas}h ${minutos}m ${segundos}s, o hazte Premium para seguir ahora.`;
  }, 1000);
}

actualizarContador();

if (usesLeft <= 0) {
  mostrarMuroDePago();
}

const themeToggle = document.getElementById('theme-toggle');
const body = document.body;

themeToggle.addEventListener('click', () => {
  body.classList.toggle('light-mode');
  if (body.classList.contains('light-mode')) {
    themeToggle.textContent = '☀️ modo oscuro';
  } else {
    themeToggle.textContent = '🌙 modo claro';
  }
});

const editor = CodeMirror.fromTextArea(document.getElementById('code-input'), {
  lineNumbers: true,
  mode: 'javascript',
  theme: 'dracula',
  tabSize: 2
});

const langInfo = {
  javascript: {
    mode: 'javascript',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
    className: 'lang-javascript'
  },
  python: {
    mode: 'python',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
    className: 'lang-python'
  },
  java: {
    mode: 'text/x-java',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
    className: 'lang-java'
  },
  cpp: {
    mode: 'text/x-c++src',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg',
    className: 'lang-cpp'
  }
};

const langSelect = document.getElementById('lang-select');
const langLogo = document.getElementById('lang-logo');

function aplicarLenguaje(lang) {
  const info = langInfo[lang];
  editor.setOption('mode', info.mode);
  langLogo.src = info.logo;
  body.classList.remove('lang-javascript', 'lang-python', 'lang-java', 'lang-cpp');
  body.classList.add(info.className);
}

langSelect.addEventListener('change', () => {
  aplicarLenguaje(langSelect.value);
});

aplicarLenguaje(langSelect.value);

const analyzeBtn = document.getElementById('analyze-btn');
const resultsDiv = document.getElementById('results');

analyzeBtn.addEventListener('click', async () => {
  const code = editor.getValue().trim();

  if (!code) {
    resultsDiv.textContent = 'Pega algo de código primero 👀';
    return;
  }

  if (usesLeft <= 0) {
    mostrarMuroDePago();
    return;
  }

  analyzeBtn.disabled = true;
  analyzeBtn.textContent = 'analizando...';
  resultsDiv.textContent = '';

  try {
    const response = await fetch('http://localhost:3000/analizar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: code,
        language: langSelect.value
      })
    });

    const data = await response.json();
    resultsDiv.textContent = data.resultado;

  } catch (error) {
    resultsDiv.textContent = 'Error: no se pudo conectar con el servidor. ¿Está corriendo?';
  }

  analyzeBtn.disabled = false;
  analyzeBtn.textContent = 'Analizar código';

  usesLeft--;
  localStorage.setItem('usesLeft', usesLeft);

  if (usesLeft <= 0) {
    if (localStorage.getItem('resetAt') === null) {
      localStorage.setItem('resetAt', Date.now() + COOLDOWN_MS);
    }
    mostrarMuroDePago();
  }

  actualizarContador();
});