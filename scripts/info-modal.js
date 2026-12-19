(function () {
  const modal = document.getElementById('info-modal');
  if (!modal) return;

  const box = modal.querySelector('.info-modal-box');
  const content = modal.querySelector('.info-modal-content');
  const closeBtn = modal.querySelector('.info-modal-close');
  let lastFocused = null;

  function openModal(btn) {
    const targetId = btn.getAttribute('data-info-target');
    const template = document.getElementById(targetId);
    if (!template) return;

    content.innerHTML = template.innerHTML;
    lastFocused = btn;
    modal.hidden = false;
    closeBtn.focus();
  }

  function closeModal() {
    modal.hidden = true;
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('.info-btn').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn));
  });

  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closeModal();
  });
})();
