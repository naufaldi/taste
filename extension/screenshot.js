function pageState() {
  return {
    url: location.href, visible: !document.hidden && visualViewport.scale === 1,
    geometry: { width: innerWidth, height: innerHeight, pixelRatio: devicePixelRatio, scrollX, scrollY },
  };
}

function selectRegion() {
  return new Promise(resolve => {
    const overlay = document.createElement('dialog');
    const instruction = 'Drag to save a region. Esc to cancel.';
    overlay.setAttribute('aria-label', instruction);
    overlay.style.cssText = `all: initial; position: fixed; inset: 0; width: 100vw; height: 100vh;
      cursor: crosshair; touch-action: none; user-select: none; overflow: hidden;`;
    const host = document.createElement('div');
    host.style.cssText = 'all: initial; pointer-events: none';
    overlay.append(host);
    const root = host.attachShadow({ mode: 'closed' });
    const hint = document.createElement('span');
    hint.textContent = instruction;
    hint.style.cssText = `position: absolute; top: 16px; left: 50%; transform: translateX(-50%);
      background: #202020; color: white; font: 14px/20px system-ui; white-space: nowrap;
      padding: 10px 14px; border-radius: 8px; pointer-events: none`;
    const box = document.createElement('div');
    box.style.cssText = `position: absolute; box-shadow: 0 0 0 1px white, 0 0 0 2px #202020,
      0 0 0 200vmax rgb(0 0 0 / 35%); pointer-events: none`;
    root.append(box, hint);
    document.documentElement.append(overlay);
    overlay.showModal();
    const events = new AbortController();
    const options = { signal: events.signal, capture: true };
    function finish(rect) {
      events.abort();
      overlay.close();
      overlay.remove();
      if (!rect) return resolve(null);
      requestAnimationFrame(() => requestAnimationFrame(() => resolve(rect)));
    }
    for (const event of ['blur', 'resize', 'scroll', 'pagehide', 'pointercancel']) {
      window.addEventListener(event, () => finish(null), options);
    }
    overlay.oncancel = () => finish(null);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        finish(null);
      }
    }, options);
    let start;
    function point(event) {
      return {
        x: Math.max(0, Math.min(innerWidth, Math.round(event.clientX))),
        y: Math.max(0, Math.min(innerHeight, Math.round(event.clientY))),
      };
    }
    function bounds(event) {
      const { x, y } = point(event);
      return {
        x: Math.min(start.x, x), y: Math.min(start.y, y),
        width: Math.abs(start.x - x), height: Math.abs(start.y - y),
      };
    }
    overlay.onpointerdown = event => {
      if (!event.isTrusted || event.button !== 0 || !event.isPrimary || start) return;
      start = point(event);
      overlay.setPointerCapture(event.pointerId);
      hint.hidden = true;
    };
    overlay.onpointermove = event => {
      if (!start || !event.isPrimary) return;
      const { x, y, width, height } = bounds(event);
      Object.assign(box.style, { left: `${x}px`, top: `${y}px`, width: `${width}px`, height: `${height}px` });
    };
    overlay.onpointerup = event => {
      if (!start || !event.isTrusted || !event.isPrimary) return;
      const rect = bounds(event);
      finish(rect.width && rect.height ? rect : null);
    };
  });
}

export function cropBounds({ width, height, rect }, bitmap) {
  const scaleX = bitmap.width / width;
  const scaleY = bitmap.height / height;
  const x = Math.ceil(rect.x * scaleX);
  const y = Math.ceil(rect.y * scaleY);
  const right = Math.floor((rect.x + rect.width) * scaleX);
  const bottom = Math.floor((rect.y + rect.height) * scaleY);
  if (x < 0 || y < 0 || right > bitmap.width || bottom > bitmap.height || right <= x || bottom <= y) {
    throw new Error('Invalid crop');
  }
  return [x, y, right - x, bottom - y];
}

async function crop(dataUrl, geometry) {
  const bitmap = await createImageBitmap(await (await fetch(dataUrl)).blob());
  try {
    const [x, y, width, height] = cropBounds(geometry, bitmap);
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext('2d').drawImage(bitmap, x, y, width, height, 0, 0, width, height);
    const blob = await canvas.convertToBlob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  } finally {
    bitmap.close();
  }
}

export async function screenshot(kind, pageUrl, tab) {
  const url = new URL(pageUrl);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Unsupported URL');
  const { id: tabId, windowId } = tab;
  const target = { tabId };
  const inspect = async () => {
    const [frame] = await chrome.scripting.executeScript({ target, func: pageState });
    if (!frame.result.visible || frame.result.url !== pageUrl) throw new Error('Page changed');
    return frame;
  };
  const initial = await inspect();
  target.documentIds = [initial.documentId];
  const geometry = initial.result.geometry;
  let rect;
  if (kind === 'region') {
    const [selection] = await chrome.scripting.executeScript({ target, func: selectRegion });
    if (!selection.result) return;
    rect = selection.result;
  }
  let switched = false;
  const activated = event => {
    if (event.windowId === windowId && event.tabId !== tabId) switched = true;
  };
  async function check() {
    const current = await inspect();
    const [active] = await chrome.tabs.query({ active: true, windowId });
    if (switched || active?.id !== tabId || JSON.stringify(current.result.geometry) !== JSON.stringify(geometry)) {
      throw new Error('View changed');
    }
  }
  chrome.tabs.onActivated.addListener(activated);
  let data;
  try {
    await check();
    data = await chrome.tabs.captureVisibleTab(windowId, { format: 'png' });
    await check();
  } finally {
    chrome.tabs.onActivated.removeListener(activated);
  }
  if (rect) {
    geometry.rect = rect;
    data = await crop(data, geometry);
  }
  if (!data.startsWith('data:image/png;base64,') || data.length > 12 * 1024 * 1024 - 16384) {
    throw new Error('Unsupported screenshot');
  }
  return {
    kind, pageUrl, geometry, requestId: crypto.randomUUID(),
    image: { contentType: 'image/png', base64: data.split(',')[1] },
  };
}
