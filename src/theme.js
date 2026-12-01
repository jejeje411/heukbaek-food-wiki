(() => {
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!toggle) return;
  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.title = dark ? '라이트 모드로 전환' : '다크 모드로 전환';
    toggle.querySelector('span').textContent = dark ? '라이트 모드' : '다크 모드';
    meta?.setAttribute('content', dark ? '#141414' : '#ffffff');
  }
  apply(root.dataset.theme === 'dark');
  toggle.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    apply(dark);
    try { localStorage.setItem('heukbaek-theme', dark ? 'dark' : 'light'); } catch {}
  });
})();
