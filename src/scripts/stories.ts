// Instagram-style story viewer for highlights.
interface StoryItem {
  type: 'image' | 'video';
  src: string;
  poster?: string;
  caption: string;
}
interface HighlightItem {
  label: string;
  stories: StoryItem[];
}

const IMAGE_MS = 5000;

export function initStories() {
  const dialog = document.querySelector<HTMLDialogElement>('dialog.stories');
  const dataEl = document.getElementById('stories-data');
  if (!dialog || !dataEl) return;
  const data: HighlightItem[] = JSON.parse(dataEl.textContent!);
  const q = <T extends Element = HTMLElement>(s: string) => dialog.querySelector<T>(s)!;
  const bars = q('[data-bars]');
  const media = q('[data-story-media]');
  const label = q('[data-story-label]');
  const caption = q('[data-story-caption]');
  const frame = q('[data-story-frame]');

  let h = 0;
  let i = 0;
  let elapsed = 0;
  let duration = IMAGE_MS;
  let last = 0;
  let paused = false;
  let raf = 0;
  let video: HTMLVideoElement | null = null;
  let ready = false;

  const fills = () => [...bars.querySelectorAll<HTMLElement>('i')];

  function show() {
    const hl = data[h];
    const st = hl.stories[i];
    label.textContent = hl.label;
    // progress bars
    if (bars.childElementCount !== hl.stories.length || bars.dataset.h !== String(h)) {
      bars.dataset.h = String(h);
      bars.replaceChildren(
        ...hl.stories.map(() => {
          const b = document.createElement('span');
          b.appendChild(document.createElement('i'));
          return b;
        }),
      );
    }
    fills().forEach((f, k) => (f.style.transform = `scaleX(${k < i ? 1 : 0})`));
    // media
    video?.pause();
    video = null;
    ready = false;
    elapsed = 0;
    if (st.type === 'video') {
      const v = document.createElement('video');
      v.src = st.src;
      if (st.poster) v.poster = st.poster;
      v.playsInline = true;
      v.preload = 'auto';
      v.addEventListener('loadedmetadata', () => {
        duration = (v.duration || 5) * 1000;
        ready = true;
      });
      v.addEventListener('waiting', () => (ready = false));
      v.addEventListener('playing', () => (ready = true));
      media.replaceChildren(v);
      video = v;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
    } else {
      const img = new Image();
      img.alt = hl.label;
      img.decoding = 'async';
      img.onload = () => (ready = true);
      img.src = st.src;
      duration = IMAGE_MS;
      media.replaceChildren(img);
      if (img.complete) ready = true;
    }
    caption.textContent = st.caption;
    caption.hidden = !st.caption;
    // preload next image
    const nx = hl.stories[i + 1] ?? data[h + 1]?.stories[0];
    if (nx?.type === 'image') new Image().src = nx.src;
  }

  function next() {
    if (i < data[h].stories.length - 1) i++;
    else if (h < data.length - 1) {
      h++;
      i = 0;
    } else return close();
    show();
  }
  function prev() {
    if (i > 0) i--;
    else if (h > 0) {
      h--;
      i = data[h].stories.length - 1;
    }
    show();
  }

  function tick(t: number) {
    const dt = last ? t - last : 0;
    last = t;
    if (!paused && ready) {
      if (video) elapsed = video.currentTime * 1000;
      else elapsed += dt;
      const k = Math.min(1, elapsed / duration);
      const f = fills()[i];
      if (f) f.style.transform = `scaleX(${k})`;
      if (k >= 1 || video?.ended) next();
    }
    raf = requestAnimationFrame(tick);
  }

  function open(index: number) {
    h = index;
    i = 0;
    paused = false;
    bars.dataset.h = '';
    dialog!.showModal();
    document.documentElement.classList.add('no-scroll');
    show();
    last = 0;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(tick);
  }
  function close() {
    dialog!.close();
  }
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(raf);
    video?.pause();
    media.replaceChildren();
    document.documentElement.classList.remove('no-scroll');
  });

  // Tap left/right, hold to pause, swipe down to close
  let pressAt = 0;
  let startY = 0;
  const setPause = (v: boolean) => {
    paused = v;
    frame.classList.toggle('is-paused', v);
    if (video) v ? video.pause() : video.play().catch(() => {});
  };
  frame.addEventListener('pointerdown', (e) => {
    if ((e.target as HTMLElement).closest('a, [data-story-close]')) return;
    pressAt = performance.now();
    startY = e.clientY;
    setPause(true);
  });
  frame.addEventListener('pointerup', (e) => {
    if (!pressAt) return;
    pressAt = performance.now() - pressAt;
    if (e.clientY - startY > 90) return close();
    setPause(false);
  });
  frame.addEventListener('pointercancel', () => setPause(false));
  const isTap = () => pressAt < 250;
  q('[data-story-next]').addEventListener('click', () => isTap() && next());
  q('[data-story-prev]').addEventListener('click', () => isTap() && prev());
  q('[data-story-close]').addEventListener('click', close);
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) close();
  });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') next();
    if (e.key === 'ArrowLeft') prev();
  });

  document.querySelectorAll<HTMLElement>('[data-highlight]').forEach((b) =>
    b.addEventListener('click', () => open(Number(b.dataset.highlight))),
  );
}
