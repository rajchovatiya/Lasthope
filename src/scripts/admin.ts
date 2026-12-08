// ─────────────────────────────────────────────────────────────
//  Lasthope admin panel (runs entirely in the browser).
//  1. Reads posts.json + highlights.json from GitHub.
//  2. Uploads are converted here: photos → .webp (+ grid tile), videos → poster frame.
//  3. "Publish" writes everything to GitHub as ONE commit → Vercel redeploys.
//  The GitHub token is stored only in this browser (localStorage).
// ─────────────────────────────────────────────────────────────
import type { Post, T } from '../data/site';
import type { Highlight, Story } from '../data/highlights';

const POSTS_FILE = 'src/data/posts.json';
const HL_FILE = 'src/data/highlights.json';
const LS_KEY = 'lasthope-admin';
const MAX_VIDEO_MB = 90; // GitHub refuses files over 100 MB
const WARN_VIDEO_MB = 20;

interface Cfg {
  token: string;
  repo: string;
  branch: string;
}
/** A converted file waiting to be published. Key = site path, e.g. /images/posts/x.webp */
type Files = Map<string, Blob>;

let cfg: Cfg;
let posts: Post[] = [];
let highlights: Highlight[] = [];
let head = ''; // commit the data was loaded from
let shas = { posts: '', hl: '' };
const pending: Files = new Map(); // published on next save
const previews = new Map<string, string>(); // site path → object URL (until Vercel has deployed it)
let dirty = false;

// ── tiny helpers ─────────────────────────────────────────────
const $ = <E extends Element = HTMLElement>(s: string, root: ParentNode = document) => root.querySelector<E>(s)!;
const esc = (s = '') => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const clone = <X>(x: X): X => JSON.parse(JSON.stringify(x));
const tr = (en = '', hi = ''): T => ({ en: en.trim(), hi: (hi || en).trim() });
const url = (p?: string) => (p ? (previews.get(p) ?? p) : '');
const mb = (b: Blob) => b.size / 1048576;

function slugify(s: string) {
  const slug = s
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
    .replace(/-+$/, '');
  return slug || `item-${Date.now().toString(36)}`;
}

function toast(msg: string, error = false) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('is-error', error);
  t.hidden = false;
  clearTimeout(Number(t.dataset.timer));
  t.dataset.timer = String(setTimeout(() => (t.hidden = true), error ? 7000 : 3500));
}

async function busy<R>(label: string, fn: () => Promise<R>): Promise<R> {
  const el = document.createElement('div');
  el.className = 'busy';
  el.innerHTML = `<div class="card">${esc(label)}</div>`;
  // Inside an open <dialog> the overlay must live in the dialog to be visible
  (document.querySelector('dialog[open]') ?? document.body).append(el);
  try {
    return await fn();
  } finally {
    el.remove();
  }
}

// ── GitHub API ───────────────────────────────────────────────
async function gh<R = any>(path: string, init: RequestInit = {}): Promise<R> {
  const res = await fetch(`https://api.github.com/repos/${cfg.repo}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg =
      res.status === 401
        ? 'Token is wrong or expired.'
        : res.status === 403 || res.status === 404
          ? 'Token has no access to this repository (needs Contents: Read and write).'
          : body.message || res.statusText;
    throw new Error(`GitHub: ${msg}`);
  }
  return res.json();
}

const decodeB64 = (b64: string) =>
  new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), (c) => c.charCodeAt(0)));

const blobToB64 = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1]);
    r.onerror = () => rej(r.error);
    r.readAsDataURL(b);
  });

async function headSha() {
  return (await gh(`/git/ref/heads/${cfg.branch}`)).object.sha as string;
}
async function readJson(file: string, ref: string) {
  const r = await gh(`/contents/${file}?ref=${ref}`);
  return { data: JSON.parse(decodeB64(r.content)), sha: r.sha as string };
}
async function fileSha(file: string, ref: string) {
  return (await gh(`/contents/${file}?ref=${ref}`)).sha as string;
}

async function load() {
  head = await headSha();
  const [p, h] = await Promise.all([readJson(POSTS_FILE, head), readJson(HL_FILE, head)]);
  posts = p.data;
  highlights = h.data;
  shas = { posts: p.sha, hl: h.sha };
  dirty = false;
  pending.clear();
  renderAll();
}

async function publish() {
  // Someone else (another phone, or a code push) changed the data since we loaded it?
  let parent = await headSha();
  if (parent !== head) {
    const [p, h] = await Promise.all([fileSha(POSTS_FILE, parent), fileSha(HL_FILE, parent)]);
    if (p !== shas.posts || h !== shas.hl)
      throw new Error('Posts were changed somewhere else since you opened the admin. Reload the page, then make your change again.');
  }
  const entries: { path: string; sha: string }[] = [];
  const blob = async (content: string, encoding: 'utf-8' | 'base64') =>
    (await gh('/git/blobs', { method: 'POST', body: JSON.stringify({ content, encoding }) })).sha as string;

  let n = 0;
  for (const [path, b] of pending) {
    $('.busy .card').textContent = `Uploading ${++n} of ${pending.size}…`;
    entries.push({ path: `public${path}`, sha: await blob(await blobToB64(b), 'base64') });
  }
  $('.busy .card').textContent = 'Saving…';
  entries.push({ path: POSTS_FILE, sha: await blob(JSON.stringify(posts, null, 2) + '\n', 'utf-8') });
  entries.push({ path: HL_FILE, sha: await blob(JSON.stringify(highlights, null, 2) + '\n', 'utf-8') });

  const base = (await gh(`/git/commits/${parent}`)).tree.sha;
  const tree = await gh('/git/trees', {
    method: 'POST',
    body: JSON.stringify({ base_tree: base, tree: entries.map((e) => ({ ...e, mode: '100644', type: 'blob' })) }),
  });
  const commit = await gh('/git/commits', {
    method: 'POST',
    body: JSON.stringify({ message: 'Admin: update posts and highlights', tree: tree.sha, parents: [parent] }),
  });
  await gh(`/git/refs/heads/${cfg.branch}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });

  head = commit.sha;
  shas = { posts: entries.at(-2)!.sha, hl: entries.at(-1)!.sha };
  pending.clear();
  dirty = false;
  renderBar();
}

// ── media conversion (canvas) ────────────────────────────────
type Source = { el: CanvasImageSource; w: number; h: number };

async function fromImage(file: Blob): Promise<Source> {
  const bmp = await createImageBitmap(file);
  return { el: bmp, w: bmp.width, h: bmp.height };
}

function once(el: HTMLElement, ev: string) {
  return new Promise<void>((res, rej) => {
    const t = setTimeout(() => rej(new Error('This video could not be read on this device.')), 20000);
    el.addEventListener(ev, () => (clearTimeout(t), res()), { once: true });
    el.addEventListener('error', () => (clearTimeout(t), rej(new Error('This video format is not supported. Use MP4.'))), { once: true });
  });
}

async function fromVideo(file: Blob): Promise<Source> {
  const v = document.createElement('video');
  v.muted = true;
  v.playsInline = true;
  v.preload = 'auto';
  v.src = URL.createObjectURL(file);
  v.load();
  await once(v, 'loadeddata');
  v.currentTime = Math.min(0.5, (v.duration || 1) / 2);
  await once(v, 'seeked');
  if (!v.videoWidth) throw new Error('This video could not be read on this device.');
  return { el: v, w: v.videoWidth, h: v.videoHeight };
}

/** fit = shrink to fit inside w×h (no crop). cover = fill exactly w×h (center crop). */
async function toWebp(src: Source, w: number, h: number, mode: 'fit' | 'cover'): Promise<Blob> {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  if (mode === 'fit') {
    const k = Math.min(1, w / src.w, h / src.h);
    c.width = Math.round(src.w * k);
    c.height = Math.round(src.h * k);
    ctx.drawImage(src.el, 0, 0, c.width, c.height);
  } else {
    c.width = w;
    c.height = h;
    const k = Math.max(w / src.w, h / src.h);
    const cw = w / k;
    const ch = h / k;
    ctx.drawImage(src.el, (src.w - cw) / 2, (src.h - ch) / 2, cw, ch, 0, 0, w, h);
  }
  const enc = (type: string, q: number) => new Promise<Blob | null>((r) => c.toBlob(r, type, q));
  let b = await enc('image/webp', 0.82);
  // Older iPhones can't make WebP: fall back to JPEG (browsers still show it fine)
  if (!b || b.type !== 'image/webp') b = await enc('image/jpeg', 0.85);
  if (!b) throw new Error('Could not convert this image.');
  return b;
}

const isVideo = (f: File) => f.type.startsWith('video/') || /\.(mp4|mov|m4v|webm)$/i.test(f.name);

function checkVideo(f: File) {
  if (mb(f) > MAX_VIDEO_MB) throw new Error(`Video is ${mb(f).toFixed(0)} MB — max is ${MAX_VIDEO_MB} MB. Compress it first.`);
  if (mb(f) > WARN_VIDEO_MB) toast(`Heads up: this video is ${mb(f).toFixed(0)} MB, so it will load slowly for visitors.`);
}

/** Converted media for a post: suffix → blob (e.g. '.webp', '-tile.webp', '.mp4'). */
async function postMedia(file: File, video: boolean) {
  const out = new Map<string, Blob>();
  if (video) {
    checkVideo(file);
    const src = await fromVideo(file);
    out.set('.mp4', file);
    out.set('.webp', await toWebp(src, 1080, 1920, 'fit'));
    out.set('-tile.webp', await toWebp(src, 480, 600, 'cover'));
  } else {
    const src = await fromImage(file);
    out.set('.webp', await toWebp(src, 1080, 1920, 'fit'));
    out.set('-tile.webp', await toWebp(src, 480, 600, 'cover'));
  }
  return out;
}

// ── paths ────────────────────────────────────────────────────
function usedPaths(extra: Iterable<string> = []) {
  const s = new Set<string>([...pending.keys(), ...extra]);
  for (const p of posts) [p.image && `${p.image}.webp`, p.video].forEach((x) => x && s.add(x));
  for (const h of highlights) {
    s.add(h.cover);
    h.stories.forEach((st) => (s.add(st.src), st.poster && s.add(st.poster)));
  }
  return s;
}
/** Make `${dir}${slug}` unique given the first file suffix that will be used. */
function uniqueBase(dir: string, slug: string, suffix: string, extra: Iterable<string> = []) {
  const used = usedPaths(extra);
  let base = `${dir}${slug}`;
  for (let i = 2; used.has(base + suffix); i++) base = `${dir}${slug}-${i}`;
  return base;
}

function stage(files: Files) {
  for (const [p, b] of files) {
    pending.set(p, b);
    const old = previews.get(p);
    if (old) URL.revokeObjectURL(old);
    previews.set(p, URL.createObjectURL(b));
  }
}

function markDirty() {
  dirty = true;
  renderAll();
}

// ── rendering ────────────────────────────────────────────────
function renderBar() {
  const save = $<HTMLButtonElement>('#save');
  const status = $('#status');
  save.disabled = !dirty;
  save.textContent = dirty ? 'Publish' : 'Saved';
  status.classList.toggle('is-dirty', dirty);
  status.textContent = dirty
    ? `Unpublished changes${pending.size ? ` · ${pending.size} new file${pending.size > 1 ? 's' : ''}` : ''} — tap Publish when ready.`
    : `${posts.length} posts · ${highlights.length} highlights · all published. New uploads appear on the site ~1–2 min after publishing.`;
}

const moveBtns = (i: number, len: number) => `
  <button class="btn btn--sm" data-up="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
  <button class="btn btn--sm" data-down="${i}" ${i === len - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>`;

const thumb = (src: string) => (src ? `<img src="${esc(url(src))}" alt="" loading="lazy" />` : `<span class="ph"></span>`);

const isNew = (...paths: (string | undefined)[]) => paths.some((p) => p && pending.has(p));

function renderAll() {
  $('#posts').innerHTML = posts
    .map(
      (p, i) => `<li class="item">
        ${thumb(p.image ? `${p.image}-tile.webp` : '')}
        <div class="item__text">
          <strong>${esc(p.title.en)}</strong>
          <small><span class="tag">${p.type}</span>${isNew(p.image && `${p.image}-tile.webp`) ? '<span class="tag tag--new">new</span>' : ''}${esc(p.caption.en.slice(0, 60))}</small>
        </div>
        <div class="item__btns">${moveBtns(i, posts.length)}<button class="btn btn--sm" data-edit="${i}">Edit</button></div>
      </li>`,
    )
    .join('');
  $('#highlights').innerHTML = highlights
    .map(
      (h, i) => `<li class="item item--round">
        ${thumb(h.cover)}
        <div class="item__text">
          <strong>${esc(h.label.en)} · ${esc(h.label.hi)}</strong>
          <small>${h.stories.length} stories</small>
        </div>
        <div class="item__btns">${moveBtns(i, highlights.length)}<button class="btn btn--sm" data-edit="${i}">Edit</button></div>
      </li>`,
    )
    .join('');
  renderBar();
}

function wireList(listSel: string, arr: () => unknown[], edit: (i: number) => void) {
  $(listSel).addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const a = arr();
    const swap = (i: number, j: number) => {
      [a[i], a[j]] = [a[j], a[i]];
      markDirty();
    };
    if (b.dataset.up) swap(+b.dataset.up, +b.dataset.up - 1);
    if (b.dataset.down) swap(+b.dataset.down, +b.dataset.down + 1);
    if (b.dataset.edit) edit(+b.dataset.edit);
  });
}

// ── post editor ──────────────────────────────────────────────
function initPostEditor() {
  const dlg = $<HTMLDialogElement>('#post-dlg');
  const form = $<HTMLFormElement>('#post-form');
  const f = form.elements as unknown as Record<string, HTMLInputElement>;
  const fileInput = f.file;
  const preview = $('[data-preview]', form);
  const err = $('[data-err]', form);
  let index = -1; // -1 = new
  let media: Map<string, Blob> | null = null;
  let mediaIsVideo = false;

  const syncType = () => {
    const type = f.type.value;
    const video = type === 'video';
    fileInput.accept = video ? 'video/*' : 'image/*';
    $('[data-pick-label]', form).textContent = video ? 'Choose video' : type === 'review' ? 'Choose screenshot' : 'Choose photo';
    $('[data-hint]', form).textContent = video
      ? 'MP4, short (under 20 MB). A cover frame is made automatically.'
      : 'Any photo. It is converted to WebP and a grid tile is made for you.';
    $('[data-review-only]', form).hidden = type !== 'review';
    if (type === 'review') f.theme.value = 'review';
    else if (f.theme.value === 'review') f.theme.value = 'candle';
  };

  const showPreview = (src: string, video: boolean) => {
    preview.innerHTML = src
      ? video
        ? `<video src="${esc(src)}" muted playsinline controls></video>`
        : `<img src="${esc(src)}" alt="" />`
      : '';
  };

  const open = (i: number) => {
    index = i;
    media = null;
    err.hidden = true;
    form.reset();
    const p: Post = i >= 0 ? posts[i] : { id: '', type: 'post', theme: 'candle', title: tr(), caption: tr() };
    $('[data-title]', form).textContent = i >= 0 ? 'Edit post' : 'New post';
    $('[data-delete]', form).hidden = i < 0;
    f.type.value = p.type;
    f.theme.value = p.theme;
    f.title_en.value = p.title.en;
    f.title_hi.value = p.title.hi === p.title.en ? '' : p.title.hi;
    f.caption_en.value = p.caption.en;
    f.caption_hi.value = p.caption.hi === p.caption.en ? '' : p.caption.hi;
    f.author_en.value = p.author?.en ?? '';
    f.author_hi.value = p.author?.hi ?? '';
    f.blog.value = p.blog ?? '';
    syncType();
    showPreview(p.video ? url(p.video) : p.image ? url(`${p.image}.webp`) : '', !!p.video);
    dlg.showModal();
  };

  f.type.addEventListener('change', () => {
    syncType();
    if (media && mediaIsVideo !== (f.type.value === 'video')) {
      media = null;
      showPreview('', false);
    }
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    err.hidden = true;
    const video = isVideo(file);
    if (video !== (f.type.value === 'video')) {
      f.type.value = video ? 'video' : 'post';
      syncType();
    }
    try {
      media = await busy('Preparing…', () => postMedia(file, video));
      mediaIsVideo = video;
      showPreview(URL.createObjectURL(video ? file : media.get('.webp')!), video);
    } catch (e) {
      media = null;
      err.textContent = (e as Error).message;
      err.hidden = false;
    }
    fileInput.value = '';
  });

  form.addEventListener('submit', (e) => {
    const type = f.type.value as Post['type'];
    const old = index >= 0 ? posts[index] : null;
    const hasMedia =
      type === 'video'
        ? (media && mediaIsVideo) || old?.video
        : (media && !mediaIsVideo) || old?.image || (type === 'review' && f.caption_en.value.trim());
    if (!hasMedia) {
      e.preventDefault();
      err.textContent = type === 'video' ? 'Choose a video.' : 'Choose a photo.';
      err.hidden = false;
      return;
    }
    const p: Post = {
      id: old?.id ?? slugify(f.title_en.value),
      type,
      theme: f.theme.value as Post['theme'],
      ...(old?.image && { image: old.image }),
      ...(old?.video && type === 'video' && { video: old.video }),
      title: tr(f.title_en.value, f.title_hi.value),
      caption: tr(f.caption_en.value, f.caption_hi.value),
    };
    if (type === 'review' && f.author_en.value.trim()) p.author = tr(f.author_en.value, f.author_hi.value);
    if (f.blog.value.trim()) p.blog = f.blog.value.trim();
    if (old?.sample) p.sample = true;

    if (media) {
      const dir = mediaIsVideo ? '/videos/' : type === 'review' ? '/images/reviews/review-' : '/images/posts/';
      const base = uniqueBase(dir, slugify(f.title_en.value), '.webp');
      const files: Files = new Map();
      for (const [suffix, b] of media) files.set(base + suffix, b);
      stage(files);
      p.image = base;
      if (mediaIsVideo) p.video = `${base}.mp4`;
      else delete p.video;
    }
    // Unique id for new posts
    if (!old) {
      let id = p.id;
      for (let n = 2; posts.some((x) => x.id === id); n++) id = `${p.id}-${n}`;
      p.id = id;
      posts.unshift(p); // newest first
    } else posts[index] = p;
    markDirty();
  });

  $('[data-cancel]', form).addEventListener('click', () => dlg.close());
  $('[data-delete]', form).addEventListener('click', () => {
    if (!confirm(`Delete “${posts[index].title.en}”?`)) return;
    posts.splice(index, 1);
    dlg.close();
    markDirty();
  });

  $('#new-post').addEventListener('click', () => open(-1));
  wireList('#posts', () => posts, open);
}

// ── highlight editor ─────────────────────────────────────────
function initHighlightEditor() {
  const dlg = $<HTMLDialogElement>('#hl-dlg');
  const form = $<HTMLFormElement>('#hl-form');
  const f = form.elements as unknown as Record<string, HTMLInputElement>;
  const list = $('[data-stories]', form);
  const err = $('[data-err]', form);
  let index = -1;
  let draft: Highlight;
  let files: Files = new Map(); // staged only when "Done" is pressed
  const draftUrl = (p?: string) => (p && files.has(p) ? (previews.get(p) ?? '') : url(p));

  const fail = (e: unknown) => {
    err.textContent = (e as Error).message;
    err.hidden = false;
  };
  const addFile = (p: string, b: Blob) => {
    files.set(p, b);
    previews.set(p, URL.createObjectURL(b));
  };

  const renderStories = () => {
    $('[data-count]', form).textContent = `(${draft.stories.length})`;
    $('[data-cover]', form).innerHTML = draft.cover ? `<img src="${esc(draftUrl(draft.cover))}" alt="" />` : '';
    list.innerHTML = draft.stories
      .map((st, i) => {
        const img = st.type === 'video' ? st.poster : st.src;
        return `<li class="item">
          ${img ? `<img src="${esc(draftUrl(img))}" alt="" loading="lazy" />` : '<span class="ph"></span>'}
          <div class="item__text">
            <small><span class="tag">${st.type}</span>${files.has(st.src) ? '<span class="tag tag--new">new</span>' : ''}</small>
            <input data-cap="en" data-i="${i}" placeholder="Caption (optional)" value="${esc(st.caption?.en)}" />
            <input data-cap="hi" data-i="${i}" placeholder="कैप्शन (हिंदी)" value="${esc(st.caption && st.caption.hi !== st.caption.en ? st.caption.hi : '')}" />
            <div class="item__btns">${moveBtns(i, draft.stories.length)}<button type="button" class="btn btn--sm btn--danger" data-del="${i}">Remove</button></div>
          </div>
        </li>`;
      })
      .join('');
    list.querySelectorAll('button').forEach((b) => (b.type = 'button'));
  };

  list.addEventListener('input', (e) => {
    const inp = e.target as HTMLInputElement;
    if (!inp.dataset.cap) return;
    const st = draft.stories[+inp.dataset.i!];
    const en = $<HTMLInputElement>(`[data-cap="en"][data-i="${inp.dataset.i}"]`, list).value;
    const hi = $<HTMLInputElement>(`[data-cap="hi"][data-i="${inp.dataset.i}"]`, list).value;
    if (en.trim() || hi.trim()) st.caption = tr(en || hi, hi);
    else delete st.caption;
  });
  list.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button');
    if (!b) return;
    const s = draft.stories;
    const swap = (i: number, j: number) => ([s[i], s[j]] = [s[j], s[i]]);
    if (b.dataset.up) swap(+b.dataset.up, +b.dataset.up - 1);
    if (b.dataset.down) swap(+b.dataset.down, +b.dataset.down + 1);
    if (b.dataset.del) s.splice(+b.dataset.del, 1);
    renderStories();
  });

  const open = (i: number) => {
    index = i;
    files = new Map();
    err.hidden = true;
    form.reset();
    draft = i >= 0 ? clone(highlights[i]) : { key: '', label: tr(), icon: 'sparkle', cover: '', stories: [] };
    $('[data-title]', form).textContent = i >= 0 ? 'Edit highlight' : 'New highlight';
    $('[data-delete]', form).hidden = i < 0;
    f.label_en.value = draft.label.en;
    f.label_hi.value = draft.label.hi === draft.label.en ? '' : draft.label.hi;
    f.icon.value = draft.icon;
    renderStories();
    dlg.showModal();
  };

  f.cover.addEventListener('change', async () => {
    const file = f.cover.files?.[0];
    f.cover.value = '';
    if (!file) return;
    err.hidden = true;
    try {
      const blob = await busy('Preparing…', async () => toWebp(await fromImage(file), 240, 240, 'cover'));
      const key = draft.key || slugify(f.label_en.value || file.name.replace(/\.\w+$/, ''));
      // New file name each time, so phones don't keep showing the old cached cover
      const p = `/images/highlights/${key}-${Date.now().toString(36)}.webp`;
      addFile(p, blob);
      draft.cover = p;
      renderStories();
    } catch (e) {
      fail(e);
    }
  });

  f.stories.addEventListener('change', async () => {
    const picked = [...(f.stories.files ?? [])];
    f.stories.value = '';
    err.hidden = true;
    let done = 0;
    await busy(`Preparing ${picked.length} file${picked.length > 1 ? 's' : ''}…`, async () => {
      for (const file of picked) {
        try {
          const slug = slugify(file.name.replace(/\.\w+$/, ''));
          if (isVideo(file)) {
            checkVideo(file);
            const poster = await toWebp(await fromVideo(file), 1080, 1920, 'fit');
            const base = uniqueBase('/videos/', slug, '.mp4', files.keys());
            addFile(`${base}.mp4`, file);
            addFile(`${base}.webp`, poster);
            draft.stories.push({ type: 'video', src: `${base}.mp4`, poster: `${base}.webp` });
          } else {
            const img = await toWebp(await fromImage(file), 1080, 1920, 'fit');
            const base = uniqueBase('/images/stories/', slug, '.webp', files.keys());
            addFile(`${base}.webp`, img);
            draft.stories.push({ type: 'image', src: `${base}.webp` });
          }
          done++;
        } catch (e) {
          fail(new Error(`${file.name}: ${(e as Error).message}`));
        }
      }
    });
    if (done) toast(`${done} stor${done > 1 ? 'ies' : 'y'} added — tap Done, then Publish.`);
    renderStories();
  });

  form.addEventListener('submit', (e) => {
    if (!draft.cover) {
      e.preventDefault();
      return fail(new Error('Choose a cover photo.'));
    }
    if (!draft.stories.length) {
      e.preventDefault();
      return fail(new Error('Add at least one story.'));
    }
    draft.label = tr(f.label_en.value, f.label_hi.value);
    draft.icon = f.icon.value;
    if (!draft.key) {
      let key = slugify(draft.label.en);
      for (let n = 2; highlights.some((h) => h.key === key); n++) key = `${slugify(draft.label.en)}-${n}`;
      draft.key = key;
    }
    // Only stage files that are still used (removed stories are dropped)
    const used = new Set([draft.cover, ...draft.stories.flatMap((s: Story) => [s.src, s.poster ?? ''])]);
    stage(new Map([...files].filter(([p]) => used.has(p))));
    if (index >= 0) highlights[index] = draft;
    else highlights.push(draft);
    markDirty();
  });

  $('[data-cancel]', form).addEventListener('click', () => dlg.close());
  $('[data-delete]', form).addEventListener('click', () => {
    if (!confirm(`Delete the “${highlights[index].label.en}” highlight and its story list?`)) return;
    highlights.splice(index, 1);
    dlg.close();
    markDirty();
  });

  $('#new-hl').addEventListener('click', () => open(-1));
  wireList('#highlights', () => highlights, open);
}

// ── boot ─────────────────────────────────────────────────────
export function initAdmin() {
  const loginEl = $('#login');
  const appEl = $('#app');
  const loginForm = $<HTMLFormElement>('#login-form');
  const loginErr = $('#login-err');

  const start = async () => {
    loginEl.hidden = true;
    appEl.hidden = false;
    try {
      await load();
    } catch (e) {
      $('#status').textContent = (e as Error).message;
      if (/Token/.test((e as Error).message)) {
        localStorage.removeItem(LS_KEY);
        appEl.hidden = true;
        loginEl.hidden = false;
        loginErr.textContent = (e as Error).message;
        loginErr.hidden = false;
      }
    }
  };

  loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = new FormData(loginForm);
    cfg = {
      token: String(d.get('token')).trim(),
      repo: String(d.get('repo')).trim().replace(/^https:\/\/github\.com\//, '').replace(/\.git$/, ''),
      branch: String(d.get('branch')).trim(),
    };
    localStorage.setItem(LS_KEY, JSON.stringify(cfg));
    loginErr.hidden = true;
    start();
  });

  $('#logout').addEventListener('click', () => {
    if (dirty && !confirm('You have unpublished changes. Log out anyway?')) return;
    localStorage.removeItem(LS_KEY);
    location.reload();
  });

  $('#save').addEventListener('click', async () => {
    try {
      await busy('Publishing…', publish);
      toast('Published! The website updates in about 1–2 minutes.');
    } catch (e) {
      toast((e as Error).message, true);
    }
  });

  document.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach((b) =>
    b.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      document.querySelectorAll<HTMLElement>('[data-view]').forEach((v) => (v.hidden = v.dataset.view !== b.dataset.tab));
    }),
  );

  addEventListener('beforeunload', (e) => {
    if (dirty) e.preventDefault();
  });

  initPostEditor();
  initHighlightEditor();

  const saved = localStorage.getItem(LS_KEY);
  if (saved) {
    cfg = JSON.parse(saved);
    start();
  } else loginEl.hidden = false;
}
