(() => {
  const bar = document.querySelector('.store-bar');
  const menu = document.getElementById('nav');
  const toggle = document.getElementById('nav-toggle');
  const picker = document.getElementById('locale-select');

  function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) setMenu(false);
  });
  bar.addEventListener('focusout', event => {
    if (!bar.contains(event.relatedTarget)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  matchMedia('(max-width: 879px)').addEventListener('change', () => setMenu(false));

  // Keep the original Chinese text and line break opportunities for switching back.
  const labels = Array.from(document.querySelectorAll('[data-en]'), element => {
    const attr = element.dataset.attr;
    const original = attr ? element.getAttribute(attr) : Array.from(element.childNodes);
    return { element, attr, original };
  });

  function setLanguage(locale) {
    document.documentElement.lang = picker.value = locale;
    for (const { element, attr, original } of labels) {
      const text = element.dataset[locale];
      if (attr) element.setAttribute(attr, text ?? original);
      else if (text === undefined) element.replaceChildren(...original);
      else element.textContent = text;
    }
  }

  // Share the store preference when hosted on cardputer.cc. Storage can be
  // unavailable in private browsing or when opening the page directly from disk.
  let locale;
  try { locale = localStorage.getItem('hub.locale'); } catch {}
  if (!['zh-CN', 'en', 'ja'].includes(locale)) {
    const language = navigator.language.split('-')[0];
    locale = ['en', 'ja'].includes(language) ? language : 'zh-CN';
  }
  setLanguage(locale);
  picker.addEventListener('change', () => {
    setLanguage(picker.value);
    try { localStorage.setItem('hub.locale', picker.value); } catch {}
  });
})();
