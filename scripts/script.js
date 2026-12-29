// ============================================
// MENU MOBILE
// ============================================
const menuToggle = document.getElementById('menuToggle');
const menu       = document.getElementById('menu');

function setMenu(open) {
  menu.classList.toggle('is-open', open);
  menu.inert = !open;
  menuToggle.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('is-locked', open);
  if (open) menu.querySelector('a')?.focus({ preventScroll: true });
}

menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

// ============================================
// LAYOUT DESKTOP
// Trajetória toda aberta no desktop; no mobile, só o primeiro item.
// ============================================
const desktop       = matchMedia('(min-width: 1024px)');
const timelineItems = document.querySelectorAll('.timeline__item');

function syncLayout() {
  if (desktop.matches) setMenu(false);
  timelineItems.forEach((item, i) => {
    item.open = desktop.matches || i === 0;
    item.querySelector('summary').tabIndex = desktop.matches ? -1 : 0;
  });
}

desktop.addEventListener('change', syncLayout);
syncLayout();

// ============================================
// HÍFEN NOS CARDS DA TRAJETÓRIA
// Evita vãos grandes no texto justificado.
// ============================================
const timelineVowel = /[aeiouáéíóúâêôãõàüy]/i;
const timelineDigraphs = new Set(['ch', 'lh', 'nh', 'rr', 'ss', 'qu', 'gu', 'th', 'sh', 'ph', 'ck']);

function hyphenateTimelineWord(raw, lang) {
  const match = raw.match(/^([^A-Za-zÀ-ÿ]*)(.*?)([^A-Za-zÀ-ÿ]*)$/);
  if (!match) return raw;

  const [, pre, word, post] = match;
  if (word.length < 8 || word === word.toUpperCase() || /[A-ZÁÉÍÓÚ]/.test(word.slice(1))) return raw;

  const chars = [...word];
  const english = lang.startsWith('en');
  let out = '';

  for (let i = 0; i < chars.length; i++) {
    out += chars[i];
    const left = i + 1;
    const right = chars.length - left;
    if (left < 3 || right < 3 || i + 1 >= chars.length) continue;

    const pair = (chars[i] + chars[i + 1]).toLowerCase();
    const nextPair = (chars[i + 1] + (chars[i + 2] || '')).toLowerCase();
    if (timelineDigraphs.has(pair) || timelineDigraphs.has(nextPair)) continue;

    const vcv = timelineVowel.test(chars[i]) && !timelineVowel.test(chars[i + 1]) && chars[i + 2] && timelineVowel.test(chars[i + 2]);
    const vccv = !english
      && !timelineVowel.test(chars[i])
      && !timelineVowel.test(chars[i + 1])
      && i > 0
      && timelineVowel.test(chars[i - 1])
      && chars[i + 2]
      && timelineVowel.test(chars[i + 2]);

    if (vcv || vccv) out += '\u00ad';
  }

  return pre + out + post;
}

function hyphenateTimeline() {
  const lang = document.documentElement.lang || 'pt-br';
  document.querySelectorAll('.timeline__body').forEach(el => {
    const clean = el.textContent.replace(/\u00ad/g, '');
    el.textContent = clean.split(/(\s+)/).map(part => (
      /^\s+$/.test(part) ? part : hyphenateTimelineWord(part, lang)
    )).join('');
  });
}

window.hyphenateTimeline = hyphenateTimeline;
hyphenateTimeline();

// ============================================
// TEMA CLARO / ESCURO
// ============================================
const root        = document.documentElement;
const systemDark  = matchMedia('(prefers-color-scheme: dark)');
const themeColors = { light: '#ffffff', dark: '#000000' };

const currentTheme = () => root.dataset.theme || (systemDark.matches ? 'dark' : 'light');

function syncThemeColor() {
  const forced = root.dataset.theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
    const media = meta.media.includes('dark') ? 'dark' : 'light';
    meta.content = themeColors[forced || media];
  });
}

document.querySelectorAll('.theme-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    // Escolha igual ao sistema: volta a seguir o sistema
    if (next === (systemDark.matches ? 'dark' : 'light')) {
      delete root.dataset.theme;
      try { localStorage.removeItem('theme'); } catch {}
    } else {
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch {}
    }
    syncThemeColor();
  });
});

syncThemeColor();

// ============================================
// ANIMAÇÃO DE ENTRADA
// ============================================
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    revealObserver.unobserve(entry.target);
  });
}, { rootMargin: '0px 0px -10% 0px' });

document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ============================================
// LINK ATIVO NA NAVEGAÇÃO
// ============================================
const navLinks = document.querySelectorAll('.nav__links a');

const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navLinks.forEach(link => {
      if (link.hash === `#${entry.target.id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });

document.querySelectorAll('main section[id]').forEach(section => sectionObserver.observe(section));

// ============================================
// ANO NO RODAPÉ
// ============================================
document.getElementById('year').textContent = new Date().getFullYear();
