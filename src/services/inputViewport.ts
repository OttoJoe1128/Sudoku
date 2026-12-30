// Restrict IME handling to account inputs. Never replace or refocus the field
// during composition. Android may resize the WebView or just its visual area.
export function bindInputViewport() {
  const viewport = window.visualViewport;
  let frame = 0;
  let current: HTMLElement | null = null;
  function update() {
    frame = 0;
    const input = document.activeElement;
    const panel = input instanceof HTMLInputElement && input.type !== 'checkbox'
      ? input.closest<HTMLElement>('#auth-modal, #username-modal') : null;
    if (current && current !== panel) {
      current.classList.remove('editing-account');
      current.style.removeProperty('--visible-height');
      current.style.removeProperty('--visible-top');
    }
    current = panel;
    if (!panel || !input) return;
    const height = Math.min(window.innerHeight, viewport?.height || window.innerHeight);
    if (height <= 0) return;
    panel.style.setProperty('--visible-height', height + 'px');
    panel.style.setProperty('--visible-top', (viewport?.offsetTop || 0) + 'px');
    panel.classList.add('editing-account');
    const body = input.closest<HTMLElement>('.modal-fixed-body');
    if (!body) return;
    const box = body.getBoundingClientRect(), rect = input.getBoundingClientRect();
    if (rect.bottom > box.bottom - 6) body.scrollTop += rect.bottom - box.bottom + 6;
    else if (rect.top < box.top + 6) body.scrollTop += rect.top - box.top - 6;
  }
  function queue() { if (!frame) frame = requestAnimationFrame(update); }
  document.addEventListener('focusin', queue);
  document.addEventListener('focusout', queue);
  window.addEventListener('resize', queue);
  viewport?.addEventListener('resize', queue);
  viewport?.addEventListener('scroll', queue);
}
