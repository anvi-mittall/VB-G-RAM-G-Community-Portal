// Scans a QR code with the camera (jsQR runs fully in the browser) and opens /verify-card/<uuid> on this site only.
(() => {
  const $ = (id) => document.getElementById(id);
  const video = $('scan-video'), canvas = $('scan-canvas'), hint = $('scan-hint'), err = $('scan-error');
  const startBtn = $('scan-start'), stopBtn = $('scan-stop');
  const CARD = /^\/verify-card\/[0-9a-f-]{36}$/i;
  let stream = null, raf = 0;
  const fail = (m) => { err.textContent = m; err.hidden = !m; };
  const go = (text) => {
    try {
      const u = new URL(text, location.origin);
      if (u.origin === location.origin && CARD.test(u.pathname)) { location.href = u.pathname; return true; }
    } catch (e) { /* not a URL */ }
    return false;
  };
  const stop = () => { cancelAnimationFrame(raf); if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; video.srcObject = null; startBtn.hidden = false; stopBtn.hidden = true; hint.textContent = 'Camera is off'; };
  const tick = () => {
    if (video.readyState === video.HAVE_ENOUGH_DATA) {
      canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = window.jsQR && window.jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });
      if (code && code.data) {
        if (go(code.data)) { stop(); return; }
        hint.textContent = 'This QR code is not a card from this portal';
      }
    }
    raf = requestAnimationFrame(tick);
  };
  startBtn.addEventListener('click', async () => {
    fail('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail('Camera access is not available here. Camera needs https:// or localhost. You can paste the link below instead.');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      video.srcObject = stream; await video.play();
      startBtn.hidden = true; stopBtn.hidden = false; hint.textContent = 'Looking for a QR code...';
      raf = requestAnimationFrame(tick);
    } catch (e) { fail('Could not open the camera. Please allow camera permission, or paste the link below.'); }
  });
  stopBtn.addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
  $('scan-manual').addEventListener('submit', (e) => { e.preventDefault(); if (!go($('scan-input').value.trim())) fail('That link is not a valid job card verification link for this portal.'); });
})();
