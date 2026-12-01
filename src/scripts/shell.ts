/*
 * Client behaviour shared by every page: theme toggle, accessible mobile menu with focus trap,
 * scroll-spy for the section sidebar, reveal-on-scroll, count-up tiles and back-to-top.
 * All motion is skipped when the visitor prefers reduced motion.
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

function initTheme(): void {
  const button = document.getElementById('theme-toggle');
  if (!button) return;
  const sync = (): void => {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    button.setAttribute('aria-pressed', dark ? 'true' : 'false');
  };
  sync();
  button.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('rollcall-theme', next);
    } catch {
      return;
    } finally {
      sync();
    }
  });
}

function initDrawer(): void {
  const toggle = document.getElementById('mobile-menu-toggle');
  const drawer = document.getElementById('mobile-nav');
  if (!toggle || !drawer) return;

  const setOpen = (open: boolean): void => {
    drawer.hidden = !open;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('drawer-open', open);
    if (open) {
      drawer.querySelector<HTMLElement>('a')?.focus();
    }
  };

  toggle.addEventListener('click', () => setOpen(drawer.hidden));

  document.addEventListener('keydown', (event) => {
    if (drawer.hidden) return;
    if (event.key === 'Escape') {
      setOpen(false);
      toggle.focus();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = [toggle, ...Array.from(drawer.querySelectorAll<HTMLElement>(FOCUSABLE))];
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  });

  drawer.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a')) setOpen(false);
  });

  window.matchMedia('(min-width: 48.01rem)').addEventListener('change', (event) => {
    if (event.matches) setOpen(false);
  });
}

function initScrollSpy(): void {
  const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-toc-link]'));
  if (links.length === 0) return;
  const targets = links
    .map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
    .filter((el): el is HTMLElement => el !== null);
  const label = document.getElementById('toc-current');

  const activate = (id: string): void => {
    for (const link of links) {
      const match = link.hash === `#${id}`;
      if (match) {
        link.setAttribute('aria-current', 'location');
        if (label) label.textContent = link.textContent;
      } else {
        link.removeAttribute('aria-current');
      }
    }
    if (location.hash !== `#${id}`) history.replaceState(null, '', `#${id}`);
  };

  const visible = new Map<string, number>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.set(entry.target.id, entry.boundingClientRect.top);
        else visible.delete(entry.target.id);
      }
      if (visible.size === 0) return;
      const [id] = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
      activate(id);
    },
    { rootMargin: '-90px 0px -60% 0px', threshold: 0 },
  );
  for (const target of targets) observer.observe(target);

  document.getElementById('toc-mobile')?.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('a')) {
      (document.getElementById('toc-mobile') as HTMLDetailsElement).open = false;
    }
  });
}

function initReveal(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (items.length === 0) return;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    for (const item of items) item.classList.add('is-visible');
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  );
  for (const item of items) observer.observe(item);
}

function initCountUp(): void {
  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-count]'));
  if (items.length === 0 || reduceMotion || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const el = entry.target as HTMLElement;
        const end = Number(el.dataset.count);
        if (!Number.isFinite(end)) continue;
        const started = performance.now();
        const duration = 700;
        const step = (now: number): void => {
          const progress = Math.min(1, (now - started) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = String(Math.round(end * eased));
          if (progress < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }
    },
    { threshold: 0.4 },
  );
  for (const item of items) observer.observe(item);
}

function initBackToTop(): void {
  document.getElementById('back-to-top')?.addEventListener('click', (event) => {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    document.getElementById('top')?.focus({ preventScroll: true });
  });
}

initTheme();
initDrawer();
initScrollSpy();
initReveal();
initCountUp();
initBackToTop();
