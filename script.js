/*
  Simple modal controller:
  - toggle by setting .is-open on root modal
  - manages focus trap, ESC key, overlay click
  - dispatches CustomEvent 'modal:open' and 'modal:close' on document
*/

(() => {
  const modal = document.getElementById('myModal');
  const dialog = modal.querySelector('.modal__dialog');
  const overlay = modal.querySelector('[data-modal-overlay]');
  const openBtn = document.getElementById('openModalBtn');
  const closeBtn = document.getElementById('closeModalBtn');
  const cancelBtn = document.getElementById('cancelBtn');
  const confirmBtn = document.getElementById('confirmBtn');

  let lastFocused = null;

  const FOCUSABLE_SELECTOR = `a[href], area[href], input:not([disabled]):not([type="hidden"]),
    select:not([disabled]), textarea:not([disabled]), button:not([disabled]), iframe, object, embed,
    [tabindex]:not([tabindex="-1"]), [contenteditable]`;

  function getFocusableElements(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR))
      .filter(el => el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement);
  }

  function openModal() {
    if (modal.classList.contains('is-open')) return;

    lastFocused = document.activeElement;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');

    window.requestAnimationFrame(() => {
      const focusable = getFocusableElements(dialog);
      if (focusable.length) focusable[0].focus();
      else dialog.focus();
    });

    document.addEventListener('keydown', handleKeydown);
    document.dispatchEvent(new CustomEvent('modal:open', { detail: { modalId: modal.id } }));
  }

  function closeModal(returnFocus = true) {
    if (!modal.classList.contains('is-open')) return;

    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');

    document.removeEventListener('keydown', handleKeydown);

    if (returnFocus && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
    document.dispatchEvent(new CustomEvent('modal:close', { detail: { modalId: modal.id } }));
  }

  function handleKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      const focusable = getFocusableElements(dialog);
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    }
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', () => closeModal());
  cancelBtn.addEventListener('click', () => closeModal());
  confirmBtn.addEventListener('click', () => {
    console.log('Confirmed!');
    closeModal();
  });

  overlay.addEventListener('click', () => closeModal());

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  window.modalController = {
    open: openModal,
    close: closeModal,
    isOpen: () => modal.classList.contains('is-open'),
  };

  document.addEventListener('modal:open', (ev) => {
    console.log('Modal opened:', ev.detail);
  });
  document.addEventListener('modal:close', (ev) => {
    console.log('Modal closed:', ev.detail);
  });
})();
