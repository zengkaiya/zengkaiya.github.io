const visitorTotal = document.querySelector('#visitor-total');
const world = document.querySelector('#visitor-world');
const mapLink = world.closest('a');
const markers = document.querySelector('#visitor-points');
const breakdown = document.querySelector('#visitor-breakdown');
const zoomIn = document.querySelector('#map-zoom-in');
const zoomOut = document.querySelector('#map-zoom-out');
const svgNamespace = 'http://www.w3.org/2000/svg';
const mapWidth = 900;
const mapHeight = 365;
const maxZoom = 3;
let view = { x: 0, y: 0, zoom: 1 };
let drag;
let suppressClick = false;
const formatNumber = new Intl.NumberFormat('en');

function updateView(x, y, zoom) {
  const width = mapWidth / zoom;
  const height = mapHeight / zoom;
  view = {
    x: Math.min(Math.max(0, x), mapWidth - width),
    y: Math.min(Math.max(0, y), mapHeight - height),
    zoom,
  };
  world.setAttribute('viewBox', `${view.x} ${view.y} ${width} ${height}`);
  world.classList.toggle('is-zoomed', zoom > 1);
  zoomIn.disabled = zoom === maxZoom;
  zoomOut.disabled = zoom === 1;
}

function changeZoom(multiplier) {
  const zoom = Math.min(maxZoom, Math.max(1, view.zoom * multiplier));
  updateView(
    view.x + (mapWidth / view.zoom - mapWidth / zoom) / 2,
    view.y + (mapHeight / view.zoom - mapHeight / zoom) / 2,
    zoom,
  );
}

zoomIn.addEventListener('click', () => changeZoom(1.5));
zoomOut.addEventListener('click', () => changeZoom(1 / 1.5));

(mapLink ?? world).addEventListener('keydown', event => {
  const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const direction = directions[event.key];
  if (!direction || view.zoom === 1) return;
  event.preventDefault();
  const [dx, dy] = direction;
  updateView(view.x + dx * 36 / view.zoom, view.y + dy * 36 / view.zoom, view.zoom);
});

world.addEventListener('pointerdown', event => {
  suppressClick = false;
  if (view.zoom === 1 || event.button !== 0) return;
  const { width } = world.getBoundingClientRect();
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, view, scale: mapWidth / view.zoom / width, moving: false };
});
world.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moving) {
    if (Math.hypot(dx, dy) < 4) return;
    drag.moving = true;
    suppressClick = true;
    world.setPointerCapture(event.pointerId);
    world.classList.add('is-moving');
  }
  updateView(
    drag.view.x - dx * drag.scale,
    drag.view.y - dy * drag.scale,
    drag.view.zoom,
  );
});
function stopDrag() {
  drag = undefined;
  world.classList.remove('is-moving');
}
world.addEventListener('pointerup', stopDrag);
world.addEventListener('pointercancel', stopDrag);
world.addEventListener('lostpointercapture', stopDrag);
world.addEventListener('pointerleave', () => {
  if (!drag?.moving) stopDrag();
});
mapLink?.addEventListener('click', event => {
  if (suppressClick && event.detail > 0) event.preventDefault();
  suppressClick = false;
});

async function readJson(response) {
  if (!response.ok) throw new Error('Visitor statistics are unavailable.');
  return response.json();
}

function showBreakdown(stats, countryPoints) {
  if (!breakdown) return;
  const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });
  const rows = stats.countries.map(({ country, pageviews }) => [
    countryPoints[country]?.[0] ?? countryNames.of(country), pageviews,
  ]);
  const located = stats.countries.reduce((sum, entry) => sum + entry.pageviews, 0);
  if (stats.total > located) rows.push(['Location unavailable', stats.total - located]);
  if (!rows.length) {
    document.querySelector('#visitor-breakdown-empty').hidden = false;
    return;
  }
  const body = breakdown.tBodies[0];
  for (const [name, count] of rows) {
    const row = body.insertRow();
    row.insertCell().textContent = name;
    row.insertCell().textContent = formatNumber.format(count);
  }
  breakdown.hidden = false;
}

async function showVisits() {
  if (location.hostname === 'zengkaiya.github.io') {
    visitorTotal.textContent = 'Live pageview statistics are unavailable on GitHub Pages.';
    return;
  }
  try {
    const method = world.hasAttribute('data-count-pageview') ? 'POST' : 'GET';
    const [stats, countryPoints] = await Promise.all([
      fetch('api/visitors', { method, cache: 'no-store' }).then(readJson),
      fetch('assets/visitor-country-points.json').then(readJson),
    ]);
    const total = formatNumber.format(stats.total);
    visitorTotal.textContent = `${total} total pageview${stats.total === 1 ? '' : 's'}`;
    const regionSummary = [];
    for (const { country, pageviews } of stats.countries) {
      const point = countryPoints[country];
      if (!point) continue;
      const [name, x, y] = point;
      const circle = document.createElementNS(svgNamespace, 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', Math.min(14, 4 + Math.sqrt(pageviews)));
      const title = document.createElementNS(svgNamespace, 'title');
      title.textContent = `${name} · ${formatNumber.format(pageviews)}`;
      circle.append(title);
      markers.append(circle);
      regionSummary.push(title.textContent);
    }
    world.setAttribute('aria-label', ['World visitor map', visitorTotal.textContent, ...regionSummary].join('. '));
    showBreakdown(stats, countryPoints);
  } catch {
    visitorTotal.textContent = 'Pageview data unavailable';
  }
}

showVisits();
