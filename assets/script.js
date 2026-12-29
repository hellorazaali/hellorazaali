(() => {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  if (button && nav) {
    function closeMenu() {
      nav.classList.remove('open');
      button.setAttribute('aria-expanded', 'false');
      button.textContent = 'Menu';
    }
    button.addEventListener('click', () => {
      const open = !nav.classList.contains('open');
      nav.classList.toggle('open', open);
      button.setAttribute('aria-expanded', String(open));
      button.textContent = open ? 'Close' : 'Menu';
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        const wasOpen = nav.classList.contains('open');
        closeMenu();
        if (wasOpen) button.focus();
      }
    });
    window.matchMedia('(min-width: 761px)').addEventListener('change', closeMenu);
  }
})();
