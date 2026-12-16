const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
const toolMenu = document.querySelector('.nav-dropdown');
const toolMenuToggle = document.querySelector('.nav-dropdown-toggle');

const scriptMetadataCards = document.querySelectorAll('[data-script-meta]');
const readScriptMetadata = async (card) => {
  const installLink = card.querySelector('a.button-primary[href$=".user.js"]');
  const metadata = card.querySelector('[data-script-meta]');
  if (!installLink || !metadata) return;

  try {
    const sourceUrl = installLink.href.replace(
      'https://github.com/Hilgo/Scripts-Tampermonkey/raw/',
      'https://raw.githubusercontent.com/Hilgo/Scripts-Tampermonkey/',
    );
    const sourceResponse = await fetch(sourceUrl, { cache: 'no-cache' });
    if (!sourceResponse.ok) throw new Error('Não foi possível consultar o código.');
    const source = await sourceResponse.text();
    const header = source.match(/^\/\/ ==UserScript==[\s\S]*?^\/\/ ==\/UserScript==/m)?.[0] ?? source.slice(0, 5000);
    const version = header.match(/^\s*\/\/\s*@version\s+(.+?)\s*$/im)?.[1]?.trim();
    const headerDate = header.match(/^\s*\/\/\s*@(?:date|updated|lastUpdated)\s+(.+?)\s*$/im)?.[1]?.trim();
    if (!version) throw new Error('O cabeçalho não informa uma versão.');

    let updatedAt = headerDate ? new Date(headerDate) : null;
    if (!updatedAt || Number.isNaN(updatedAt.getTime())) {
      const rawPath = new URL(installLink.href).pathname.split('/raw/refs/heads/main/')[1];
      if (!rawPath) throw new Error('Não foi possível identificar o arquivo no repositório.');
      const filePath = rawPath.split('/').map(decodeURIComponent).join('/');
      const commitUrl = new URL('https://api.github.com/repos/Hilgo/Scripts-Tampermonkey/commits');
      commitUrl.searchParams.set('path', filePath);
      commitUrl.searchParams.set('per_page', '1');
      const commitResponse = await fetch(commitUrl, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-cache',
      });
      if (!commitResponse.ok) throw new Error('Não foi possível consultar a data de atualização.');
      const commits = await commitResponse.json();
      updatedAt = new Date(commits[0]?.commit?.committer?.date ?? commits[0]?.commit?.author?.date);
    }
    if (Number.isNaN(updatedAt.getTime())) throw new Error('A data de atualização não está disponível.');

    const formattedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'medium', timeZone: 'UTC' }).format(updatedAt);
    metadata.textContent = `Versão ${version} · Atualizado em ${formattedDate}`;
  } catch {
    metadata.textContent = 'Não foi possível consultar a versão agora. Tente novamente mais tarde.';
  }
};
scriptMetadataCards.forEach((card) => { void readScriptMetadata(card.closest('.script-card') ?? card); });

document.querySelectorAll('[data-copy-card-link]').forEach((button) => {
  button.addEventListener('click', async () => {
    const card = button.closest('.script-card');
    const status = card?.querySelector('[data-copy-status]');
    if (!card?.id) return;

    const shareUrl = new URL(window.location.href);
    shareUrl.hash = card.id;
    let copied = false;
    try {
      await navigator.clipboard.writeText(shareUrl.href);
      copied = true;
    } catch {
      const temporaryInput = document.createElement('textarea');
      try {
        temporaryInput.value = shareUrl.href;
        temporaryInput.setAttribute('readonly', '');
        temporaryInput.style.position = 'fixed';
        temporaryInput.style.opacity = '0';
        document.body.append(temporaryInput);
        temporaryInput.select();
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      } finally {
        temporaryInput.remove();
      }
    }

    const message = copied ? 'Link copiado!' : 'Não foi possível copiar o link.';
    button.title = message;
    button.setAttribute('aria-label', message);
    if (status) status.textContent = copied
      ? `Link para ${card.querySelector('h3')?.textContent.trim() ?? 'este código'} copiado para a área de transferência.`
      : message;
    window.setTimeout(() => {
      button.title = 'Copiar link para este código';
      button.setAttribute('aria-label', 'Copiar link para este código');
    }, 2200);
  });
});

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
menuButton?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menu?.classList.contains('is-open')) return;
  event.preventDefault();
  menu.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  toolMenu?.classList.remove('is-open');
  toolMenuToggle?.setAttribute('aria-expanded', 'false');
});
menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  menu.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  toolMenu?.classList.remove('is-open');
  toolMenuToggle?.setAttribute('aria-expanded', 'false');
}));

const closeToolMenu = (restoreFocus = false) => {
  toolMenu?.classList.remove('is-open');
  toolMenuToggle?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) toolMenuToggle?.focus();
};
toolMenuToggle?.addEventListener('click', () => {
  const isOpen = toolMenu?.classList.toggle('is-open') ?? false;
  toolMenuToggle.setAttribute('aria-expanded', String(isOpen));
});
document.addEventListener('click', (event) => {
  if (toolMenu && !toolMenu.contains(event.target)) closeToolMenu();
});
toolMenu?.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeToolMenu(true);
  }
});
menu?.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !menu.classList.contains('is-open')) return;
  event.preventDefault();
  menu.classList.remove('is-open');
  menuButton?.setAttribute('aria-expanded', 'false');
  menuButton?.focus();
});

const expandDisclosureTarget = (hash) => {
  if (!hash?.startsWith('#')) return;
  const target = document.getElementById(hash.slice(1));
  const disclosure = target?.matches('details.guide-disclosure')
    ? target
    : target?.closest('details.guide-disclosure');
  if (disclosure) disclosure.open = true;
};

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (link) expandDisclosureTarget(link.getAttribute('href'));
});
expandDisclosureTarget(window.location.hash);
window.addEventListener('hashchange', () => expandDisclosureTarget(window.location.hash));

const topbar = document.querySelector('.topbar');
if (topbar) {
  let previousScrollY = window.scrollY;
  let downwardDistance = 0;
  let upwardDistance = 0;
  let scrollFramePending = false;
  let keyboardNavigationActive = false;

  document.addEventListener('keydown', () => { keyboardNavigationActive = true; }, true);
  document.addEventListener('pointerdown', () => { keyboardNavigationActive = false; }, true);

  const updateTopbarVisibility = () => {
    const currentScrollY = window.scrollY;
    const delta = currentScrollY - previousScrollY;
    previousScrollY = currentScrollY;

    const menuIsOpen = topbar.querySelector('nav.is-open');
    const headerHasKeyboardFocus = keyboardNavigationActive
      && topbar.contains(document.activeElement)
      && document.activeElement !== document.body;

    if (currentScrollY <= topbar.offsetHeight || menuIsOpen || headerHasKeyboardFocus) {
      topbar.classList.remove('is-hidden');
      downwardDistance = 0;
      upwardDistance = 0;
    } else if (delta > 0) {
      downwardDistance += delta;
      upwardDistance = 0;
      if (downwardDistance >= 14) topbar.classList.add('is-hidden');
    } else if (delta < 0) {
      upwardDistance -= delta;
      downwardDistance = 0;
      if (upwardDistance >= 8) topbar.classList.remove('is-hidden');
    }

    scrollFramePending = false;
  };

  window.addEventListener('scroll', () => {
    if (scrollFramePending) return;
    scrollFramePending = true;
    window.requestAnimationFrame(updateTopbarVisibility);
  }, { passive: true });

  topbar.addEventListener('focusin', () => topbar.classList.remove('is-hidden'));
}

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

const floatingSupportLinks = [...document.querySelectorAll('.floating-support-link')];
const footer = document.querySelector('.site-footer');
const updateFloatingSupportVisibility = () => {
  const footerRect = footer?.getBoundingClientRect();
  const footerIsVisible = footerRect && footerRect.top < window.innerHeight && footerRect.bottom > 0;
  const shouldShow = window.scrollY > 400 && !footerIsVisible;
  floatingSupportLinks.forEach((link) => { link.hidden = !shouldShow; });
};
window.addEventListener('scroll', updateFloatingSupportVisibility, { passive: true });
window.addEventListener('resize', updateFloatingSupportVisibility);
updateFloatingSupportVisibility();

const closeDialog = (dialog, trigger) => {
  dialog.close();
  dialog.remove();
  trigger?.focus();
};

document.querySelectorAll('.permission-images img').forEach((image) => {
  image.loading = 'lazy';
  image.decoding = 'async';
});

document.querySelectorAll('.zoomable-image, .permission-images img:not(.no-zoom)').forEach((image) => {
  image.classList.add('zoomable-image');
  image.tabIndex = 0;
  image.setAttribute('role', 'button');
  image.setAttribute('aria-label', `Ampliar imagem: ${image.alt}`);
  const open = () => {
    const images = [...document.querySelectorAll('.zoomable-image')];
    let imageIndex = images.indexOf(image);
    const dialog = document.createElement('dialog');
    dialog.className = 'image-dialog';
    dialog.innerHTML = `<button class="image-dialog-close" type="button" aria-label="Fechar imagem ampliada">×</button><h2 class="image-dialog-title"></h2><figure class="image-dialog-figure"><button class="image-dialog-previous" type="button" aria-label="Imagem anterior">←</button><img alt=""><button class="image-dialog-next" type="button" aria-label="Próxima imagem">→</button><figcaption class="image-dialog-caption"></figcaption></figure>`;
    document.body.append(dialog);
    const enlargedImage = dialog.querySelector('img');
    const title = dialog.querySelector('.image-dialog-title');
    const caption = dialog.querySelector('.image-dialog-caption');
    const previousButton = dialog.querySelector('.image-dialog-previous');
    const nextButton = dialog.querySelector('.image-dialog-next');
    const showImage = (index) => {
      imageIndex = Math.max(0, Math.min(index, images.length - 1));
      const currentImage = images[imageIndex];
      enlargedImage.src = currentImage.currentSrc || currentImage.src;
      enlargedImage.alt = currentImage.alt;
      title.textContent = currentImage.dataset.imageTitle
        || currentImage.closest('details')?.querySelector(':scope > summary')?.textContent.trim()
        || currentImage.closest('section')?.querySelector('h2')?.textContent.trim()
        || '';
      dialog.setAttribute('aria-label', title.textContent || currentImage.alt);
      caption.textContent = currentImage.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
      title.hidden = !title.textContent;
      caption.hidden = !caption.textContent;
      previousButton.disabled = imageIndex === 0;
      nextButton.disabled = imageIndex === images.length - 1;
    };
    previousButton.addEventListener('click', () => showImage(imageIndex - 1));
    nextButton.addEventListener('click', () => showImage(imageIndex + 1));
    showImage(imageIndex);
    dialog.showModal();
    dialog.querySelector('.image-dialog-close').focus();
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    dialog.addEventListener('click', (event) => { if (event.target === dialog) closeDialog(dialog, image); });
    dialog.querySelector('.image-dialog-close').addEventListener('click', () => closeDialog(dialog, image));
    dialog.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); showImage(imageIndex - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); showImage(imageIndex + 1); }
    });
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
