(() => {
  const {reader, text: tr} = SiteLanguage;
  if (reader) return;

  const phone = document.getElementById('scr');
  const iconDefs = document.getElementById('phone-icon-defs');
  const launch = document.getElementById('capture-launch');
  const dialog = document.getElementById('editor-capture');
  const preview = dialog.querySelector('#capture-preview');
  const status = dialog.querySelector('#capture-status');
  const stage = dialog.querySelector('.capture-stage');
  const formats = [...dialog.querySelectorAll('[data-capture-format]')];
  const download = dialog.querySelector('#capture-download');
  const share = dialog.querySelector('#capture-share');
  const retry = dialog.querySelector('#capture-retry');
  const tab = dialog.querySelector('#capture-tab');
  const canCaptureTab = !!(navigator.mediaDevices?.getDisplayMedia && window.CropTarget?.fromElement &&
    window.BrowserCaptureMediaStreamTrack?.prototype.cropTo);
  const renderers = new Map();
  let pending = Promise.resolve();
  let shots, format = 'screen', request = 0;

  function loadRenderer(name, file) {
    if (renderers.has(name)) return renderers.get(name);
    const loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `js/vendor/${file}`;
      script.onload = () => {
        script.remove();
        if (window[name]) resolve(window[name]);
        else reject(new Error('Renderer unavailable'));
      };
      script.onerror = () => { script.remove(); reject(new Error('Could not load renderer')); };
      document.head.append(script);
    }).catch(error => {
      renderers.delete(name);
      throw error;
    });
    renderers.set(name, loading);
    return loading;
  }

  function omitFromPrint(node) {
    return node.matches('.im-message-options');
  }

  async function encodeLocalImage(url, image) {
    if (!image) {
      image = new Image();
      image.src = url;
      let timeout;
      try {
        await Promise.race([
          image.decode(),
          new Promise((_, reject) => { timeout = setTimeout(reject, 5000); }),
        ]);
      } finally {
        clearTimeout(timeout);
      }
    }

    const {naturalWidth: width, naturalHeight: height} = image;
    const scale = Math.min(1, 2400 / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  }

  async function renderSvg() {
    const api = await loadRenderer('domtoimage', 'dom-to-image-more-3.11.0.min.js');
    const loadedImages = new Map([...phone.querySelectorAll('img')]
      .filter(image => image.complete && image.naturalWidth)
      .map(image => [image.currentSrc || image.src, image]));
    const recovering = new Map();
    const recovered = new Set();
    let missingLocalImages = false;
    let missingExternalImages = false;
    const canvas = await api.toCanvas(phone, {
      pixelRatio: 3,
      preserveScroll: true,
      filterFonts: ({used}) => used,
      httpTimeout: 5000,
      style: {borderRadius:'0'},
      filter: node => node.nodeType !== Node.ELEMENT_NODE ||
        (!omitFromPrint(node) && getComputedStyle(node).display !== 'none'),
      onclone: clone => clone.prepend(iconDefs.cloneNode(true)),
      requestInterceptor: (url, {type, status}) => {
        if (status === undefined || (type !== api.ResourceType.IMAGE && type !== api.ResourceType.CSS_IMAGE)) return;
        const local = new URL(url, document.baseURI);
        if (local.origin !== location.origin) return;
        // Reuse the decoded <img>; CSS wallpapers can be loaded via the image cache.
        if (!recovering.has(url)) {
          recovering.set(url, encodeLocalImage(local.href, loadedImages.get(local.href)).then(data => {
            recovered.add(url);
            return data;
          }));
        }
        return recovering.get(url);
      },
      onImageError: ({url}) => {
        if (recovered.has(url)) return;
        if (new URL(url, document.baseURI).origin === location.origin) missingLocalImages = true;
        else missingExternalImages = true;
      },
    });
    const alpha = canvas.getContext('2d').getImageData(canvas.width >> 1, canvas.height >> 1, 1, 1).data[3];
    if (!alpha) throw new Error('Empty screenshot');
    return {canvas, missingImages:missingLocalImages || missingExternalImages, missingLocalImages, missingExternalImages};
  }

  async function renderCanvas() {
    const render = await loadRenderer('html2canvas', 'html2canvas-pro-2.6.5.min.js');
    const canvas = await render(phone, {
      scale: 3,
      useCORS: true,
      imageTimeout: 5000,
      logging: false,
      ignoreElements: omitFromPrint,
      onclone: (doc, clone) => {
        clone.style.borderRadius = '0';
        // Individual SVG icons are serialized in isolation by this renderer.
        const definitions = iconDefs.querySelector('defs');
        const references = [...definitions.children].map(node => `[fill="url(#${node.id})"], [stroke="url(#${node.id})"]`).join(',');
        const icons = new Set([...clone.querySelectorAll(references)].map(node => node.ownerSVGElement));
        icons.delete(null);
        for (const icon of icons) icon.prepend(doc.importNode(definitions, true));
      },
    });
    return {canvas, missingImages:false};
  }

  async function renderPhone() {
    // Safari and iOS browsers can silently omit images inside an SVG foreignObject.
    const webkit = navigator.vendor === 'Apple Computer, Inc.' || CSS.supports('-webkit-touch-callout', 'none');
    if (webkit) {
      try { return await encodePrint(await renderCanvas()); }
      catch { return encodePrint(await renderSvg()); }
    }
    let svg;
    try { svg = await encodePrint(await renderSvg()); }
    catch { return encodePrint(await renderCanvas()); }
    if (!svg.missingLocalImages) return svg;

    // An SVG can render successfully while still missing the wallpaper or app icons.
    // Retry the entire capture without an SVG when local images could not be embedded.
    try {
      const raster = await encodePrint(await renderCanvas());
      return {...raster, missingImages:svg.missingExternalImages};
    } catch {
      return svg;
    }
  }

  function storyCanvas(screen) {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    const background = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    background.addColorStop(0, '#131e38');
    background.addColorStop(.55, '#182745');
    background.addColorStop(1, '#080e1f');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const glow = ctx.createRadialGradient(230, 360, 0, 230, 360, 900);
    glow.addColorStop(0, '#4c79d4');
    glow.addColorStop(1, '#4c79d400');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.min(816 / screen.width, 1480 / screen.height);
    const width = screen.width * scale, height = screen.height * scale;
    const x = (canvas.width - width) / 2, y = (canvas.height - height) / 2;
    const edge = ctx.createLinearGradient(x, y, x + width, y + height);
    edge.addColorStop(0, '#a7b5d1');
    edge.addColorStop(.32, '#263451');
    edge.addColorStop(.82, '#131b2d');
    edge.addColorStop(1, '#7182ac');
    ctx.save();
    ctx.fillStyle = edge;
    ctx.shadowColor = '#050916b3';
    ctx.shadowBlur = 65;
    ctx.shadowOffsetY = 28;
    ctx.beginPath();
    ctx.roundRect(x - 15, y - 15, width + 30, height + 30, 79);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#090b12';
    ctx.beginPath();
    ctx.roundRect(x - 12, y - 12, width + 24, height + 24, 76);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, 64);
    ctx.clip();
    ctx.drawImage(screen, x, y, width, height);
    return canvas;
  }

  function png(canvas) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => {
      if (blob) resolve(blob);
      else reject(new Error('Could not encode PNG'));
    }, 'image/png'));
  }

  async function encodePrint({canvas, missingImages, missingLocalImages, missingExternalImages}) {
    const files = await Promise.all([png(canvas), png(storyCanvas(canvas))]);
    return {files, missingImages, missingLocalImages, missingExternalImages};
  }

  async function readTab(streamRequest, fitFrame) {
    const stream = await streamRequest;
    const track = stream.getVideoTracks()[0];
    const video = document.createElement('video');
    video.muted = true;
    let timeout;
    try {
      if (track?.getSettings().displaySurface !== 'browser' || !track.cropTo) throw new Error('Choose this tab');
      const frame = (async () => {
        fitFrame();
        await track.cropTo(await CropTarget.fromElement(phone));
        if (track.readyState !== 'live') throw new Error('Capture ended');
        video.srcObject = stream;
        await video.play();
        for (;;) {
          const rect = phone.getBoundingClientRect();
          if (video.videoWidth && video.videoHeight &&
            Math.abs(video.videoWidth * rect.height / (video.videoHeight * rect.width) - 1) <= .025) break;
          await new Promise(resolve => video.requestVideoFrameCallback(resolve));
        }
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        return canvas;
      })();
      const canvas = await Promise.race([frame, new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Tab capture timed out')), 6000);
      })]);
      return encodePrint({canvas, missingImages:false});
    } finally {
      clearTimeout(timeout);
      video.srcObject = null;
      stream.getTracks().forEach(item => item.stop());
    }
  }

  function showShots([screen, story]) {
    clearShots();
    const date = new Date().toISOString().replace(/[:.]/g, '-');
    shots = Object.fromEntries([['screen', screen], ['story', story]].map(([type, blob]) => {
      const file = new File([blob], `fablyphone-${type}-${date}.png`, {type:'image/png'});
      return [type, {file, url:URL.createObjectURL(file)}];
    }));
    select(format);
  }

  function clearShots() {
    preview.hidden = true;
    preview.removeAttribute('src');
    if (shots) Object.values(shots).forEach(shot => URL.revokeObjectURL(shot.url));
    shots = null;
  }

  function canShare(file) {
    try {
      return !!file && !!navigator.share && !!navigator.canShare?.({files:[file]});
    } catch {
      return false;
    }
  }

  function select(next) {
    format = next;
    formats.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.captureFormat === format)));
    const shot = shots?.[format];
    if (shot) preview.src = shot.url;
    preview.hidden = !shot;
    download.disabled = !shot;
    share.hidden = !canShare(shot?.file);
  }

  function capture() {
    const id = ++request;
    const current = () => id === request && dialog.open;
    retry.hidden = true;
    tab.hidden = true;
    stage.setAttribute('aria-busy', 'true');
    status.textContent = tr('Preparando o print…', 'Preparing the screenshot…');
    pending = pending.then(async () => {
      if (!current()) return;
      try {
        if (!phone.clientWidth || !phone.clientHeight) throw new Error('Phone is hidden');
        const {files, missingImages} = await renderPhone();
        if (!current()) return;
        showShots(files);
        status.textContent = missingImages ? tr('Algumas imagens não puderam ser incluídas.', 'Some images could not be included.') : '';
        tab.hidden = !missingImages || !canCaptureTab;
      } catch (error) {
        if (!current()) return;
        console.warn('Fablyphone: screenshot export failed', error);
        status.textContent = canCaptureTab
          ? tr('A captura automática falhou. Use “Capturar esta aba” e escolha a aba do editor.', 'Automatic capture failed. Use “Capture this tab” and choose the editor tab.')
          : tr('Não foi possível gerar o print. Tente novamente.', 'Could not generate the screenshot. Please try again.');
        retry.hidden = false;
        tab.hidden = !canCaptureTab;
      } finally {
        if (current()) stage.setAttribute('aria-busy', 'false');
      }
    });
  }

  tab.textContent = tr('Capturar esta aba', 'Capture this tab');
  tab.addEventListener('click', async () => {
    const id = ++request;
    const frame = phone.parentElement;
    const {offsetWidth:width, offsetHeight:height} = frame;
    const fitFrame = () => {
      frame.style.setProperty('--capture-tab-scale', Math.min(1, (innerWidth - 24) / width, (innerHeight - 24) / height));
    };
    frame.style.setProperty('--capture-tab-width', `${width}px`);
    frame.style.setProperty('--capture-tab-height', `${height}px`);
    fitFrame();
    window.addEventListener('resize', fitFrame);
    frame.dataset.capturingTab = '';
    dialog.dataset.capturingTab = '';
    try {
      const stream = navigator.mediaDevices.getDisplayMedia({
        video:{displaySurface:'browser'}, audio:false,
        preferCurrentTab:true, selfBrowserSurface:'include', surfaceSwitching:'exclude',
      });
      const {files} = await readTab(stream, fitFrame);
      if (dialog.open && id === request) {
        showShots(files);
        status.textContent = '';
        tab.hidden = retry.hidden = true;
      }
    } catch (error) {
      if (dialog.open && id === request) {
        console.warn('Fablyphone: tab capture failed', error);
        status.textContent = tr('Não foi possível capturar a aba. Se abrir o seletor, escolha esta aba do editor.', 'Could not capture the tab. If the picker opens, choose this editor tab.');
      }
    } finally {
      window.removeEventListener('resize', fitFrame);
      delete frame.dataset.capturingTab;
      delete dialog.dataset.capturingTab;
      frame.style.removeProperty('--capture-tab-width');
      frame.style.removeProperty('--capture-tab-height');
      frame.style.removeProperty('--capture-tab-scale');
      if (dialog.open && id === request) (tab.hidden ? download : tab).focus();
    }
  });

  formats.forEach(button => button.addEventListener('click', () => select(button.dataset.captureFormat)));
  launch.querySelector('span').textContent = tr('Tirar print', 'Take screenshot');
  const guideLaunch = document.getElementById('editor-guide-launch');
  if (guideLaunch?.parentElement) {
    guideLaunch.insertAdjacentElement('afterend', launch);
  }
  launch.hidden = false;
  launch.addEventListener('click', () => {
    select('screen');
    openEditorDialog(dialog);
    capture();
  });
  dialog.querySelector('.capture-close').addEventListener('click', () => closeEditorDialog(dialog));
  dialog.addEventListener('close', () => {
    request++;
    clearShots();
  });
  retry.addEventListener('click', capture);
  download.addEventListener('click', () => {
    const file = shots?.[format]?.file;
    if (!file) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
  });
  share.addEventListener('click', async () => {
    const file = shots?.[format]?.file;
    if (!canShare(file)) return;
    const id = request;
    try {
      await navigator.share({files:[file]});
    } catch (error) {
      if (id === request && dialog.open && error.name !== 'AbortError') {
        status.textContent = tr('Não foi possível compartilhar. Você ainda pode baixar o PNG.', 'Sharing failed. You can still download the PNG.');
      }
    }
  });
})();
