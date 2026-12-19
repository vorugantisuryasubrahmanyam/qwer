(function () {
  if (window.__tbCursorLoaded) return;
  window.__tbCursorLoaded = true;

  // 1. Block pop-ups & ads
  window.open = function () { return null; };
  const style = document.createElement('style');
  style.textContent = `
    #taw, #rhs, [data-text-ad], .uEierd, .commercial-unit-desktop-top,
    [aria-label="Ads"], iframe[src*="doubleclick"], iframe[src*="googlesyndication"] {
      display: none !important;
    }
  `;
  document.documentElement.appendChild(style);

  // 2. Virtual Cursor Setup
  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;
  const step = 28;

  const cursor = document.createElement('div');
  Object.assign(cursor.style, {
    position: 'fixed',
    left: x + 'px',
    top: y + 'px',
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    background: 'rgba(66, 133, 244, 0.85)',
    border: '2px solid #ffffff',
    boxShadow: '0 0 8px rgba(0,0,0,0.6)',
    zIndex: '2147483647',
    pointerEvents: 'none',
    transform: 'translate(-50%, -50%)'
  });
  document.body.appendChild(cursor);

  function updateCursor() {
    x = Math.max(0, Math.min(window.innerWidth - 1, x));
    y = Math.max(0, Math.min(window.innerHeight - 1, y));
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
  }

  // 3. Remote D-Pad & Click Controls
  window.addEventListener('keydown', function (e) {
    const active = document.activeElement;
    const isTyping = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');

    // Allow normal typing when an input box is focused (press Back/Escape to exit input)
    if (isTyping && e.keyCode !== 13 && e.keyCode !== 27 && e.keyCode !== 10009) {
      return;
    }

    switch (e.keyCode) {
      case 37: // Left
        e.preventDefault();
        x -= step;
        updateCursor();
        break;
      case 39: // Right
        e.preventDefault();
        x += step;
        updateCursor();
        break;
      case 38: // Up (scrolls page if near top edge)
        e.preventDefault();
        if (y <= 40) window.scrollBy(0, -150);
        else { y -= step; updateCursor(); }
        break;
      case 40: // Down (scrolls page if near bottom edge)
        e.preventDefault();
        if (y >= window.innerHeight - 40) window.scrollBy(0, 150);
        else { y += step; updateCursor(); }
        break;
      case 13: // OK / Enter button -> Click element under cursor
        if (!isTyping) {
          e.preventDefault();
          const el = document.elementFromPoint(x, y);
          if (el) {
            el.focus();
            el.click();
          }
        }
        break;
      case 27: // Escape / Tizen Back button -> Unfocus input box
      case 10009:
        if (isTyping) {
          e.preventDefault();
          active.blur();
        }
        break;
    }
  }, true);
})();
