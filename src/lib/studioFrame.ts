/** Inclinación sutil, brillo y ampliación en `<dialog>` para pozos de estudio (`[data-studio-frame]`). */

const TILT_DEG = 4;
const SHOWN_THRESHOLD = 0.2;

let sharedShowObserver: IntersectionObserver | null = null;
const shownTargets = new Set<Element>();

function getShowObserver(): IntersectionObserver {
  if (sharedShowObserver) return sharedShowObserver;
  sharedShowObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-shown');
        shownTargets.delete(entry.target);
        sharedShowObserver?.unobserve(entry.target);
      }
    },
    { threshold: SHOWN_THRESHOLD }
  );
  return sharedShowObserver;
}

function allowMotion(tilt: HTMLElement): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.matchMedia('(pointer: coarse)').matches) return false;
  if (document.documentElement.getAttribute('data-presentation-active') === 'true') return false;
  if (tilt.closest('[data-presentation-mode="true"]')) return false;
  return true;
}

function ensureLightbox(): HTMLDialogElement {
  let dialog = document.getElementById('studio-frame-lightbox') as HTMLDialogElement | null;
  if (dialog) return dialog;

  dialog = document.createElement('dialog');
  dialog.id = 'studio-frame-lightbox';
  dialog.className = 'studio-frame-lightbox';
  dialog.setAttribute('aria-label', 'Ilustración ampliada');
  dialog.innerHTML = `
    <div class="studio-frame-lightbox-inner">
      <button type="button" class="studio-frame-lightbox-close" aria-label="Cerrar vista ampliada">
        <span aria-hidden="true">✕</span> Cerrar
      </button>
      <figure class="studio-frame-lightbox-figure">
        <picture>
          <source class="studio-frame-lightbox-avif" type="image/avif" />
          <img class="studio-frame-lightbox-img" width="1200" height="900" alt="" decoding="async" />
        </picture>
      </figure>
    </div>
  `;
  document.body.appendChild(dialog);

  const closeBtn = dialog.querySelector('.studio-frame-lightbox-close') as HTMLButtonElement;
  let lastFocus: HTMLElement | null = null;

  const close = () => {
    if (!dialog.open) return;
    dialog.close();
    lastFocus?.focus();
    lastFocus = null;
  };

  closeBtn.addEventListener('click', close);
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) close();
  });

  (dialog as HTMLDialogElement & { __openFrom?: (tilt: HTMLElement) => void }).__openFrom = (tilt) => {
    const img = tilt.querySelector('img');
    if (!img) return;
    const avif = tilt.querySelector('source[type="image/avif"]') as HTMLSourceElement | null;
    const dialogImg = dialog.querySelector('.studio-frame-lightbox-img') as HTMLImageElement;
    const dialogAvif = dialog.querySelector('.studio-frame-lightbox-avif') as HTMLSourceElement;
    dialogImg.src = img.currentSrc || img.src;
    dialogImg.alt = img.alt;
    if (img.width) dialogImg.width = img.width;
    if (img.height) dialogImg.height = img.height;
    if (avif?.srcset) {
      dialogAvif.srcset = avif.srcset;
    } else {
      dialogAvif.removeAttribute('srcset');
    }
    lastFocus = tilt;
    dialog.showModal();
    closeBtn.focus();
  };

  return dialog;
}

function bindTilt(tilt: HTMLElement): () => void {
  if (tilt.dataset.studioBound === 'true') return () => {};
  tilt.dataset.studioBound = 'true';

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!reduce.matches) {
    shownTargets.add(tilt);
    getShowObserver().observe(tilt);
  } else {
    tilt.classList.add('is-shown');
  }

  let frame = 0;
  let pending: { x: number; y: number } | null = null;

  const paint = () => {
    frame = 0;
    if (!pending || !allowMotion(tilt)) return;
    const rotateX = (0.5 - pending.y) * TILT_DEG;
    const rotateY = (pending.x - 0.5) * TILT_DEG;
    tilt.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    tilt.style.setProperty('--sheen-x', `${(pending.x * 100).toFixed(1)}%`);
    tilt.style.setProperty('--sheen-y', `${(pending.y * 100).toFixed(1)}%`);
    tilt.classList.add('is-tilting');
    pending = null;
  };

  const onMove = (event: PointerEvent) => {
    if (!allowMotion(tilt) || event.pointerType !== 'mouse') return;
    const rect = tilt.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    pending = {
      x: Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (event.clientY - rect.top) / rect.height)),
    };
    if (!frame) frame = window.requestAnimationFrame(paint);
  };

  const reset = () => {
    if (frame) window.cancelAnimationFrame(frame);
    frame = 0;
    pending = null;
    tilt.style.transform = '';
    tilt.classList.remove('is-tilting');
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    if (!tilt.hasAttribute('data-enlarge')) return;
    event.preventDefault();
    openLightbox(tilt);
  };

  const onClick = (event: MouseEvent) => {
    if (!tilt.hasAttribute('data-enlarge')) return;
    if (document.documentElement.getAttribute('data-presentation-active') === 'true') return;
    if (tilt.closest('[data-presentation-mode="true"]')) return;
    event.preventDefault();
    openLightbox(tilt);
  };

  tilt.addEventListener('pointermove', onMove);
  tilt.addEventListener('pointerleave', reset);
  tilt.addEventListener('pointercancel', reset);
  tilt.addEventListener('keydown', onKeyDown);
  tilt.addEventListener('click', onClick);

  const onReduce = () => {
    if (reduce.matches) reset();
  };
  reduce.addEventListener('change', onReduce);

  return () => {
    tilt.removeEventListener('pointermove', onMove);
    tilt.removeEventListener('pointerleave', reset);
    tilt.removeEventListener('pointercancel', reset);
    tilt.removeEventListener('keydown', onKeyDown);
    tilt.removeEventListener('click', onClick);
    reduce.removeEventListener('change', onReduce);
    sharedShowObserver?.unobserve(tilt);
    shownTargets.delete(tilt);
    reset();
    delete tilt.dataset.studioBound;
  };
}

function openLightbox(tilt: HTMLElement): void {
  const dialog = ensureLightbox();
  const opener = (dialog as HTMLDialogElement & { __openFrom?: (tilt: HTMLElement) => void }).__openFrom;
  opener?.(tilt);
}

export function initStudioFrames(): void {
  const cleanups: Array<() => void> = [];
  document.querySelectorAll<HTMLElement>('[data-studio-frame]').forEach((tilt) => {
    cleanups.push(bindTilt(tilt));
  });
  const release = () => {
    cleanups.forEach((fn) => fn());
    document.removeEventListener('astro:before-swap', release);
  };
  document.addEventListener('astro:before-swap', release, { once: true });
}