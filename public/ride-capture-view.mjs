const FRAME_RATE = 15;

function visible(element, win) {
  if (!element || !element.getClientRects().length) return false;
  if (element.checkVisibility) return element.checkVisibility({checkOpacity: true, checkVisibilityCSS: true});
  for (let node = element; node; node = node.parentElement) {
    const style = win.getComputedStyle(node);
    if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) return false;
  }
  return true;
}

function drawMedia(ctx, source, width, height, rect, fit) {
  if (!width || !height || !rect.width || !rect.height) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.width, rect.height);
  ctx.clip();
  if (fit === 'cover' || fit === 'contain') {
    const scale = Math[fit === 'cover' ? 'max' : 'min'](rect.width / width, rect.height / height);
    const w = width * scale, h = height * scale;
    ctx.drawImage(source, rect.x + (rect.width - w) / 2, rect.y + (rect.height - h) / 2, w, h);
  } else {
    ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height);
  }
  ctx.restore();
}

// Use the browser's actual line breaks, including CJK and scrolled bubbles.
// Cache the layout until the live utterance, its font or its geometry changes.
function captionLines(paragraph, box, font, cache, directOnly = false) {
  const key = [paragraph.textContent, font, box.width, box.height, paragraph.scrollTop].join('|');
  if (cache.get(paragraph)?.key === key) return cache.get(paragraph).lines;
  const doc = paragraph.ownerDocument, range = doc.createRange();
  const nodes = doc.createTreeWalker(paragraph, 4); // SHOW_TEXT
  const lines = [];
  let node;
  while ((node = nodes.nextNode())) {
    if (directOnly && node.parentElement !== paragraph) continue;
    let offset = 0;
    for (const char of node.data) {
      range.setStart(node, offset);
      offset += char.length;
      range.setEnd(node, offset);
      const rect = range.getBoundingClientRect();
      if (!rect.width || !rect.height || rect.bottom <= box.top || rect.top >= box.bottom) continue;
      const y = rect.top - box.top;
      let line = lines.at(-1);
      if (!line || Math.abs(line.y - y) > 1) {
        line = {x: rect.left - box.left, y, height: rect.height, text: ''};
        lines.push(line);
      }
      line.text += char;
    }
  }
  cache.set(paragraph, {key, lines});
  return lines;
}

function boxPath(ctx, rect, radius) {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(rect.x, rect.y, rect.width, rect.height, Math.min(radius || 0, rect.height / 2, rect.width / 2));
  else ctx.rect(rect.x, rect.y, rect.width, rect.height);
}

// Render only the controls present on this application surface. Text, paths,
// positions and colors come from its DOM, including language and control state.
function drawWidget(ctx, el, win, textCache, icons) {
  if (!visible(el, win) || el.matches('.sr-only, [hidden], input, option, style, script')) return;
  const box = el.getBoundingClientRect();
  if (box.width <= 1 || box.height <= 1 || box.bottom < 0 || box.top > win.innerHeight) return;
  const style = win.getComputedStyle(el);
  ctx.save();
  try {
    boxPath(ctx, box, parseFloat(style.borderTopLeftRadius));
    ctx.fillStyle = style.backgroundColor; ctx.fill();
    const border = parseFloat(style.borderTopWidth);
    if (border > 0) { ctx.strokeStyle = style.borderTopColor; ctx.lineWidth = border; ctx.stroke(); }
    if (el.tagName.toLowerCase() === 'svg') {
      const key = el.innerHTML + style.color + box.width + box.height;
      let icon = icons.get(el);
      if (!icon || icon.key !== key) {
        const copy = el.cloneNode(true);
        copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        copy.setAttribute('width', box.width); copy.setAttribute('height', box.height);
        const originals = [el, ...el.querySelectorAll('*')], copies = [copy, ...copy.querySelectorAll('*')];
        for (let i = 0; i < originals.length; i++) {
          const css = win.getComputedStyle(originals[i]);
          for (const key of ['fill','stroke','stroke-width','stroke-linejoin','stroke-linecap','opacity']) {
            copies[i].setAttribute(key, css.getPropertyValue(key));
          }
        }
        const image = new win.Image();
        image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new win.XMLSerializer().serializeToString(copy));
        icon = {key, image}; icons.set(el, icon);
      }
      if (icon.image.complete && icon.image.naturalWidth) ctx.drawImage(icon.image, box.x, box.y, box.width, box.height);
      return;
    }
    if (el.tagName === 'CANVAS' || el.tagName === 'IMG') {
      if (el.tagName === 'CANVAS' || (el.complete && el.naturalWidth)) drawMedia(ctx, el, el.naturalWidth || el.width, el.naturalHeight || el.height, box, style.objectFit);
      return;
    }
    if (style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflow === 'hidden') ctx.clip();
    if ([...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())) {
      ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
      ctx.textBaseline = 'middle'; ctx.fillStyle = style.color;
      for (const line of captionLines(el, box, ctx.font, textCache, true)) ctx.fillText(line.text, box.x + line.x, box.y + line.y + line.height / 2);
    }
    for (const child of el.children) drawWidget(ctx, child, win, textCache, icons);
  } finally { ctx.restore(); }
}

function drawCaption(ctx, el, win, cache) {
  if (!el?.textContent || !visible(el, win)) return;
  const box = el.getBoundingClientRect(), style = win.getComputedStyle(el);
  const bubble = win.getComputedStyle(el.parentElement, '::before');
  const tail = win.getComputedStyle(el.parentElement, '::after');
  const curve = /^path\("([^"]+)"\)$/.exec(tail.clipPath)?.[1];
  if (curve && win.Path2D) {
    ctx.save();
    ctx.translate(box.left + parseFloat(tail.left), box.bottom);
    ctx.fillStyle = tail.backgroundColor;
    ctx.fill(new win.Path2D(curve));
    ctx.restore();
  }
  ctx.save();
  ctx.beginPath();
  const radius = parseFloat(style.borderTopLeftRadius) || 0;
  if (ctx.roundRect) ctx.roundRect(box.x, box.y, box.width, box.height, radius);
  else ctx.rect(box.x, box.y, box.width, box.height);
  ctx.clip();
  ctx.fillStyle = bubble.backgroundColor;
  ctx.fillRect(box.x, box.y, box.width, box.height);
  ctx.fillStyle = style.color;
  ctx.font = [style.fontStyle, style.fontWeight, style.fontSize, style.fontFamily].join(' ');
  ctx.textBaseline = 'middle';
  for (const line of captionLines(el, box, ctx.font, cache)) {
    ctx.fillText(line.text, box.x + line.x, box.y + line.y + line.height / 2);
  }
  ctx.restore();
}

export function createRideCaptureView({document: doc = globalThis.document, window: win = globalThis.window} = {}) {
  const findRide = () => doc.querySelector('#rideCameraModal') || doc.querySelector('.camera-fullscreen');
  let root = findRide();
  const canvas = doc.createElement('canvas');
  if (!root || !visible(root, win)) throw new DOMException('Open the ride camera to record.', 'InvalidStateError');
  if (!canvas.captureStream) throw new DOMException('Canvas recording is unavailable.', 'NotSupportedError');
  const initial = root.getBoundingClientRect();
  const scale = Math.min(2, 1280 / Math.max(initial.width, initial.height), 720 / Math.min(initial.width, initial.height));
  canvas.width = Math.max(2, 2 * Math.round(initial.width * scale / 2));
  canvas.height = Math.max(2, 2 * Math.round(initial.height * scale / 2));
  const ctx = canvas.getContext('2d', {alpha: false});
  if (!ctx) throw new DOMException('Canvas drawing is unavailable.', 'NotSupportedError');
  const captions = new WeakMap(), icons = new WeakMap();
  const drawControl = el => drawWidget(ctx, el, win, captions, icons);
  let video, overlay, view, heard, spoken;
  function bind() {
    video = root.querySelector('#cameraVideo'); overlay = root.querySelector('#soulOverlay');
    view = root.querySelector('#cameraView');
    heard = root.querySelector('#heardText'); spoken = root.querySelector('#cameraCaption');
  }
  bind();
  if (!view) throw new DOMException('The ride camera is unavailable.', 'InvalidStateError');
  const soul = overlay?.querySelector('[data-soul]')?.dataset.soul;
  let imageKey, image, stream, frame = 0, stopped = false, previous = -Infinity;

  function paintActor() {
    if (!visible(overlay, win)) return;
    const frame = overlay.querySelector('canvas');
    if (visible(frame, win) && frame.width && frame.height) {
      drawMedia(ctx, frame, frame.width, frame.height, frame.getBoundingClientRect());
      return;
    }
    const img = overlay.querySelector('img');
    if (visible(img, win) && img.complete && img.naturalWidth) {
      drawMedia(ctx, img, img.naturalWidth, img.naturalHeight, img.getBoundingClientRect(), win.getComputedStyle(img).objectFit);
      return;
    }
    const svg = overlay.querySelector('svg.soul-flat');
    if (!visible(svg, win)) return;
    const key = [svg.dataset.soul, svg.dataset.expression, svg.dataset.activity].join('/');
    if (key !== imageKey) {
      imageKey = key;
      image = new win.Image();
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new win.XMLSerializer().serializeToString(svg));
    }
    if (image.complete && image.naturalWidth) {
      drawMedia(ctx, image, image.naturalWidth, image.naturalHeight, svg.getBoundingClientRect(), 'contain');
    }
  }

  function paint() {
    const rect = root.getBoundingClientRect();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (!rect.width || !rect.height) return;
    // Keep the encoded frame dimensions fixed if the rider rotates the phone.
    const zoom = Math.min(canvas.width / rect.width, canvas.height / rect.height);
    const x = (canvas.width - rect.width * zoom) / 2 - rect.x * zoom;
    const y = (canvas.height - rect.height * zoom) / 2 - rect.y * zoom;
    ctx.setTransform(zoom, 0, 0, zoom, x, y);
    ctx.save();
    try {
      ctx.beginPath();
      ctx.rect(rect.x, rect.y, rect.width, rect.height);
      ctx.clip();
      const modal = [...doc.querySelectorAll('dialog[open]')].filter(el => visible(el, win)).at(-1);
      if (modal && !modal.matches('.map-fullscreen-shell')) {
        // A modal obscures the ride. Do not record camera pixels behind its
        // backdrop or any input from a separate, unrelated app dialog.
        if (modal.matches('#rideSettings, #appSettingsDialog')) drawControl(modal);
        return;
      }
      const map = modal || root.querySelector('.scene-map-layer:not([hidden])');
      if (map && visible(map, win)) {
        ctx.fillStyle = win.getComputedStyle(doc.body).backgroundColor;
        ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
        drawControl(map);
        if (modal) return;
      } else if (root.dataset.sceneMode !== 'map') {
        ctx.fillStyle = win.getComputedStyle(view).backgroundColor;
        ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
        if (video?.readyState >= 2 && visible(video, win)) {
          drawMedia(ctx, video, video.videoWidth, video.videoHeight, video.getBoundingClientRect(), win.getComputedStyle(video).objectFit);
        }
        paintActor();
      }
      for (const el of root.querySelectorAll('.camera-top, .scene-switch, .scene-camera-permission, .ride-listening-status, .camera-bottom, .camera-control-status')) drawControl(el);
      drawCaption(ctx, heard, win, captions);
      drawCaption(ctx, spoken, win, captions);
    } finally {
      ctx.restore();
    }
  }
  function stop() {
    if (stopped) return;
    stopped = true;
    win.cancelAnimationFrame(frame);
    win.removeEventListener('pagehide', stop);
    doc.removeEventListener('velo:screen', onScreen);
    for (const track of stream?.getTracks() || []) track.stop();
    image = undefined;
    canvas.width = canvas.height = 1;
  }
  function onScreen() {
    if (root.isConnected) return;
    const next = findRide();
    if (next && next.querySelector('#cameraView') && next.querySelector('#soulOverlay [data-soul]')?.dataset.soul === soul) {
      root = next; bind(); return;
    }
    interrupt();
  }
  function interrupt() {
    if (stopped) return;
    const track = stream?.getVideoTracks()[0];
    stop();
    // stop() itself does not fire ended. The recorder owns a separate audio
    // track and needs this event to finalize when navigation removes the scene.
    track?.dispatchEvent(new win.Event('ended'));
  }
  function tick(time) {
    onScreen();
    if (stopped) return;
    if (time - previous >= 1000 / FRAME_RATE) {
      previous = time;
      try { paint(); } catch { interrupt(); return; }
    }
    frame = win.requestAnimationFrame(tick);
  }
  try {
    stream = canvas.captureStream(FRAME_RATE);
    if (!stream.getVideoTracks().length) throw new DOMException('No recording track.', 'NotSupportedError');
    paint();
    frame = win.requestAnimationFrame(tick);
    win.addEventListener('pagehide', stop);
    doc.addEventListener('velo:screen', onScreen);
    return {stream, stop};
  } catch (error) {
    stop();
    throw error;
  }
}
