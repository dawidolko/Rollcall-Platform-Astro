/*
 * Float tuck: moves the floating buttons (support, accessibility) out of the way on phones, so
 * they never cover the text or a field someone is reading. One self-contained file without
 * dependencies: copy it to public/ and load it on every page, after the scripts that add the
 * buttons:
 *
 *   <script src="/float-tuck.js" defer></script>
 *
 * Below 640 px the buttons slide under the bottom edge while the page is scrolled down. They
 * come back on scrolling up, at the top, at the end of the page and as soon as one of them gets
 * the keyboard focus. They are only moved, never hidden or resized, so they stay in the tab
 * order and keep their full target size, and an open panel is never moved. With reduced motion
 * the same happens without the slide. Styles are set from the script property by property,
 * which a strict Content-Security-Policy allows. On the script tag, data-selector replaces the
 * list of roots and data-max the width in pixels.
 */
(function () {
  var data = (document.currentScript && document.currentScript.dataset) || {};
  var SELECTOR = data.selector || '.supb, .a11yp';
  var phone = window.matchMedia('(max-width: ' + ((Number(data.max) || 640) - 0.02) + 'px)');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');
  var STEP = 12;
  var EDGE = 48;
  var tucked = false;
  var anchor = 0;
  var queued = false;

  function roots() {
    return Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
  }

  function busy(root) {
    return root.contains(document.activeElement) || root.querySelector('[aria-expanded="true"]');
  }

  function place(next) {
    var list = roots();
    if (next && list.some(busy)) next = false;
    if (next === tucked) return;
    tucked = next;
    list.forEach(function (root) {
      root.style.transition = still.matches ? 'none' : 'transform 200ms ease';
      root.style.transform = next ? 'translateY(10rem)' : '';
    });
  }

  function update() {
    queued = false;
    var end = document.documentElement.scrollHeight - window.innerHeight;
    var y = Math.max(0, Math.min(window.scrollY, end));
    if (!phone.matches || y < EDGE || end - y < EDGE) {
      anchor = y;
      place(false);
    } else if (y > anchor + STEP) {
      anchor = y;
      place(true);
    } else if (y < anchor - STEP) {
      anchor = y;
      place(false);
    } else if (tucked ? y > anchor : y < anchor) {
      anchor = y;
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(update);
  }

  anchor = window.scrollY;
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  document.addEventListener('focusin', function (event) {
    if (tucked && event.target.closest && event.target.closest(SELECTOR)) place(false);
  });
})();
