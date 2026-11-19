const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
const storage = {
  get(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Keep the page usable when storage is unavailable. */ }
  },
};

menuButton?.addEventListener('click', () => {
  const isOpen = menu?.classList.toggle('is-open') ?? false;
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menu.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
}));

const controls = document.querySelector('.accessibility-controls');
const textSelector = 'h1, h2, h3, h4, p, a, button, li, figcaption, span, strong, b, label';
const textElements = [...document.querySelectorAll(textSelector)];
const applyFontSize = (adjustment) => {
  const scale = 1 + (adjustment * 0.1);
  textElements.forEach((element) => {
    element.dataset.baseFontSize ??= getComputedStyle(element).fontSize;
    element.style.fontSize = `${parseFloat(element.dataset.baseFontSize) * scale}px`;
  });
};

let fontAdjustment = Number(storage.get('font-size-adjustment', '0')) || 0;
const highContrast = storage.get('high-contrast', 'false') === 'true';
applyFontSize(fontAdjustment);
document.body.classList.toggle('high-contrast', highContrast);
controls?.querySelector('[data-contrast]')?.setAttribute('aria-pressed', String(highContrast));

controls?.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.font) {
    fontAdjustment = Math.max(-2, Math.min(6, fontAdjustment + (button.dataset.font === 'increase' ? 1 : -1)));
    storage.set('font-size-adjustment', String(fontAdjustment));
    applyFontSize(fontAdjustment);
  }
  if (button.hasAttribute('data-contrast')) {
    const active = !document.body.classList.contains('high-contrast');
    document.body.classList.toggle('high-contrast', active);
    storage.set('high-contrast', String(active));
    button.setAttribute('aria-pressed', String(active));
  }
});

const closeDialog = (dialog, trigger) => {
  dialog.close();
  dialog.remove();
  trigger?.focus();
};

document.querySelectorAll('.zoomable-image, .permission-images img').forEach((image) => {
  image.loading = 'lazy';
  image.decoding = 'async';
  image.classList.add('zoomable-image');
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `Ampliar imagem: ${image.alt}`);
  const open = () => {
    const dialog = document.createElement('dialog');
    dialog.className = 'image-dialog';
    dialog.innerHTML = `<button class="image-dialog-close" type="button" aria-label="Fechar imagem ampliada">×</button><img src="${image.currentSrc || image.src}" alt="${image.alt}">`;
    document.body.append(dialog);
    dialog.showModal();
    dialog.querySelector('.image-dialog-close').focus();
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(dialog, image); });
    dialog.querySelector('.image-dialog-close').addEventListener('click', () => closeDialog(dialog, image));
  };
  image.addEventListener('click', open);
  image.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); }
  });
});

const pixValue = '00020126580014br.gov.bcb.pix0136539d8032-917a-420f-8a4c-b3a62b8fc23152040000530398654045.005802BR5901N6001C62230519FerramentaProfessor63044EC7';
const assetPrefix = location.pathname.includes('/ferramentas/') ? '../' : '';
document.querySelectorAll('.footer-support-link').forEach((link) => link.addEventListener('click', (event) => {
  event.preventDefault();
  const dialog = document.createElement('dialog');
  dialog.className = 'pix-dialog';
  dialog.innerHTML = `<button type="button" class="pix-dialog-close" aria-label="Fechar janela Pix">×</button><div class="pix-dialog-content"><p class="eyebrow">APOIO OPCIONAL</p><h2>Valeu por apoiar o projeto!</h2><p>Se essas ferramentas ajudaram no seu dia a dia, você pode contribuir com um cafézinho de R$ 5.</p><img class="pix-qr-code" src="${assetPrefix}assets/qrcode-pix.png" alt="QR code para fazer um Pix de 5 reais" width="280" height="280"><label for="pix-code">Pix copia e cola</label><textarea id="pix-code" readonly>${pixValue}</textarea><button type="button" class="pix-copy-button">Copiar chave Pix</button></div>`;
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('.pix-dialog-close').focus();
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  dialog.addEventListener('click', (dialogEvent) => { if (dialogEvent.target === dialog) closeDialog(dialog, link); });
  dialog.querySelector('.pix-dialog-close').addEventListener('click', () => closeDialog(dialog, link));
  dialog.querySelector('.pix-copy-button').addEventListener('click', async (copyEvent) => {
    const button = copyEvent.currentTarget;
    try {
      await navigator.clipboard.writeText(pixValue);
    } catch {
      dialog.querySelector('#pix-code').select();
      document.execCommand('copy');
    }
    button.textContent = 'Chave copiada!';
  });
}));

const backToTop = document.createElement('button');
backToTop.type = 'button';
backToTop.className = 'back-to-top';
backToTop.setAttribute('aria-label', 'Voltar ao início da página');
backToTop.title = 'Voltar ao topo';
backToTop.textContent = '↑';
document.body.append(backToTop);
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
const updateBackToTop = () => backToTop.classList.toggle('is-visible', window.scrollY > 240);
window.addEventListener('scroll', updateBackToTop, { passive: true });
updateBackToTop();

const footer = document.querySelector('.site-footer');
if (footer && 'IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => document.body.classList.toggle('footer-in-view', entry.isIntersecting), { threshold: 0.05 }).observe(footer);
}
