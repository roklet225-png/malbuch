// Offline-Betrieb und Hinweis zum Installieren
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('Offline-Speicher', e)));
{
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
if (!installed && navigator.maxTouchPoints > 1 && /Mac|iPad|iPhone/.test(navigator.userAgent)) {
  const p = document.createElement('p'); p.id = 'inst';
  p.innerHTML = '<b>Erst installieren, dann malen:</b> Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Bilder, die du hier im Browser malst, erscheinen nicht automatisch in der installierten App.';
  document.querySelector('.hero').after(p);
}
}
