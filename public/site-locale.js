// Shared by the standalone tool and policy documents outside the Next.js layout.
window.ssobigLocale = (() => {
  const key = 'ssobig_locale';
  const supported = ['ko', 'en', 'ja', 'zh'];

  function select(locale) {
    if (!supported.includes(locale)) return;
    try { localStorage.setItem(key, locale); } catch {}
    try { document.cookie = key + '=' + locale + '; Path=/; Max-Age=31536000; SameSite=Lax'; } catch {}
  }

  async function resolve() {
    try {
      const saved = localStorage.getItem(key);
      if (supported.includes(saved)) return saved;
    } catch {}
    try {
      const saved = document.cookie.match(/(?:^|;\s*)ssobig_locale=(\w+)/)?.[1];
      if (supported.includes(saved)) return saved;
    } catch {}
    try {
      const response = await fetch('/api/site-locale', { cache: 'no-store' });
      const { locale } = await response.json();
      if (supported.includes(locale)) return locale;
    } catch { /* Leave the original document usable offline. */ }
    return 'ko';
  }

  return { resolve, select };
})();
