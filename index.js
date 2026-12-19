(function () {
  if (window.__tbCursorLoaded) return;
  window.__tbCursorLoaded = true;

  function init() {
    if (!document.body) {
      setTimeout(init, 100);
      return;
    }

    // 1. Block pop-ups & ads
    window.open = function () { return null; };
    const style = document.createElement('style');
    style.textContent = `
      #taw, #rhs, [data-text-ad], .uEierd, .commercial-unit-desktop-top,
      [aria-label="Ads"], iframe[src*="doubleclick"], iframe[src*="googlesyndication"],
      ins.adsbygoogle, [id*="google_ads"], [class*="ad-banner"], [class*="popup"] {
        display: none !important;
      }
      #__tb_cursor {
        position: fixed !important;
        width: 24px !important;
        height: 24px !important;
        border-radius: 50% !important;
        background: #ff3b30 !important;
        border: 3px solid #ffffff !important;
        box-shadow: 0 0 12px rgba(0,0,0,0.9) !important;
        z-index: 2147483647 !important;
        pointer-events: none !important;
        transform: translate(-50%, -50%) !important;
        display: block !important;
        visibility: visible !important;
        opacity: 1 !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);

    // 2. Floating Back Button
    const backBtn = document.createElement('button');
    backBtn.textContent = '← Back';
    Object.assign(backBtn.style, {
      position: 'fixed',
      top: '14px',
      left: '14px',
      zIndex: '2147483646',
      padding: '8px 14px',
      fontSize: '15px',
      fontWeight: 'bold',
      color: '#ffffff',
      background: 'rgba(20, 20, 20, 0.88)',
      border: '2px solid #ffffff',
      borderRadius: '20px'
    });
    backBtn.addEventListener('click', function () {
      window.history.back();
    });
    document.body.appendChild(backBtn);

    // 3. Create High-Visibility Cursor
    let x = Math.floor(window.innerWidth / 2);
    let y = Math.floor(window.innerHeight / 2);
    const step = 30;

    const cursor = document.createElement('div');
    cursor.id = '__tb_cursor';
    cursor.style.left = x + 'px';
    cursor.style.top = y + 'px';
    document.body.appendChild(cursor);

    // Keep cursor on top even if website rewrites <body>
    setInterval(function () {
      if (!document.getElementById('__tb_cursor') && document.body) {
        document.body.appendChild(cursor);
      }
      if (document.body && document.body.lastElementChild !== cursor) {
        document.body.appendChild(cursor);
      }
    }, 1000);

    function updateCursor() {
      x = Math.max(2, Math.min(window.innerWidth - 2, x));
      y = Math.max(2, Math.min(window.innerHeight - 2, y));
      cursor.style.left = x + 'px';
      cursor.style.top = y + 'px';

      // Trigger hover effects on buttons/menus under cursor
      const hoverEl = document.elementFromPoint(x, y);
      if (hoverEl) {
        hoverEl.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: x, clientY: y }));
        hoverEl.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, clientX: x, clientY: y }));
      }
    }

    // 4. Remote D-Pad, Full Mouse Click & Back Controls
    window.addEventListener('keydown', function (e) {
      const active = document.activeElement;
      const isTyping = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');

      if (isTyping && e.keyCode !== 13 && e.keyCode !== 27 && e.keyCode !== 10009) {
        return;
      }

      switch (e.keyCode) {
        case 37: // Left
          e.preventDefault();
          e.stopPropagation();
          x -= step;
          updateCursor();
          break;
        case 39: // Right
          e.preventDefault();
          e.stopPropagation();
          x += step;
          updateCursor();
          break;
        case 38: // Up
          e.preventDefault();
          e.stopPropagation();
          if (y <= 45) window.scrollBy(0, -180);
          else { y -= step; updateCursor(); }
          break;
        case 40: // Down
          e.preventDefault();
          e.stopPropagation();
          if (y >= window.innerHeight - 45) window.scrollBy(0, 180);
          else { y += step; updateCursor(); }
          break;
        case 13: // OK / Enter -> Full realistic click sequence
          if (!isTyping) {
            e.preventDefault();
            e.stopPropagation();
            const el = document.elementFromPoint(x, y);
            if (el) {
              el.focus();
              ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(function (type) {
                el.dispatchEvent(new MouseEvent(type, {
                  bubbles: true,
                  cancelable: true,
                  view: window,
                  clientX: x,
                  clientY: y
                }));
              });
            }
          }
          break;
        case 27: // Escape / Tizen Back
        case 10009:
          e.preventDefault();
          e.stopPropagation();
          if (isTyping) {
            active.blur();
          } else if (window.history.length > 1) {
            window.history.back();
          }
          break;
      }
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
