/*
 * แผนที่การเดินทาง (sections/journey-map.html)
 * สร้างจากกิจกรรมใน DAYS ของ journey.js (window.JOURNEY_DAYS) โดยจับคู่ช่อง map ของแต่ละกิจกรรมกับพิกัดใน PLACES
 * ช่อง map ที่เป็น "lat,lng" ใช้พิกัดนั้นได้เลย ถ้าเพิ่มสถานที่ใหม่ ให้เพิ่มพิกัดใน PLACES (ไม่ใส่ = ไม่แสดงบนแผนที่)
 * พิกัดเป็นตำแหน่งโดยประมาณ เส้นทางลากเป็นเส้นตรงระหว่างจุด ไม่ใช่ถนนจริง
 */
(function () {
  const app = document.getElementById('jmap-app');
  const DAYS = window.JOURNEY_DAYS;
  if (!app || !DAYS) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // เมือง/พื้นที่ (แสดงเมื่อดูแผนที่ระยะไกล)
  const CITIES = {
    bodhgaya: { name: 'พุทธคยา', ll: [24.6959, 84.9914] },
    rajgir: { name: 'ราชคฤห์', ll: [25.0150, 85.4250] },
    nalanda: { name: 'นาลันทา', ll: [25.1357, 85.4436] },
    vaishali: { name: 'เวสาลี', ll: [26.0000, 85.1200] },
    kushinagar: { name: 'กุสินารา', ll: [26.7400, 83.8880] },
    ramagrama: { name: 'รามคาม', ll: [27.4997, 83.6807] },
    lumbini: { name: 'ลุมพินี', ll: [27.4800, 83.2760] },
    kapilavastu: { name: 'กบิลพัสดุ์', ll: [27.5650, 83.0620] },
    shravasti: { name: 'สาวัตถี', ll: [27.5170, 82.0460] },
    ayodhya: { name: 'อโยธยา', ll: [26.7950, 82.1940] },
    sarnath: { name: 'สารนาถ', ll: [25.3790, 83.0230] },
    bangkok: { name: 'กรุงเทพฯ', ll: [13.7200, 100.6800] }
  };

  // พิกัดสถานที่ (ตรงกับช่อง map ใน journey.js)
  const PLACES = {
    'Wat Thai Buddhagaya, Bodh Gaya': { ll: [24.6926, 84.9886], city: 'bodhgaya', name: 'วัดไทยพุทธคยา' },
    'Mahabodhi Temple, Bodh Gaya': { ll: [24.6959, 84.9914], city: 'bodhgaya', name: 'พระมหาเจดีย์พุทธคยา' },
    'Sujata Stupa, Bakraur, Bodh Gaya': { ll: [24.6975, 85.0011], city: 'bodhgaya', name: 'สถูปกุฏินางสุชาดา' },
    'Sujata Temple, Bodh Gaya': { ll: [24.6936, 84.9998], city: 'bodhgaya', name: 'ต้นอชปาลนิโครธ' },
    'Dungeshwari Cave Temples, Gaya': { ll: [24.7578, 85.0446], city: 'bodhgaya', name: 'เขาดงคสิริ' },
    'Vulture Peak, Rajgir, Bihar': { ll: [25.0035, 85.4375], city: 'rajgir', name: 'เขาคิชฌกูฏ' },
    'Venuvan, Rajgir, Bihar': { ll: [25.0228, 85.4172], city: 'rajgir', name: 'วัดเวฬุวันมหาวิหาร' },
    'Ruins of Nalanda Mahavihara, Nalanda, Bihar': { ll: [25.1357, 85.4436], city: 'nalanda', name: 'มหาวิทยาลัยนาลันทา' },
    'Telia Bhandar Black Buddha, Nalanda, Bihar': { ll: [25.1412, 85.4467], city: 'nalanda', name: 'หลวงพ่อพุทธองค์ดำ' },
    'Wat Thai Nalanda, Bihar': { ll: [25.1290, 85.4505], city: 'nalanda', name: 'วัดไทยนาลันทา' },
    'Relic Stupa, Vaishali, Bihar': { ll: [25.9893, 85.1296], city: 'vaishali', name: 'ปาวาลเจดีย์' },
    'Kolhua, Vaishali, Bihar': { ll: [26.0117, 85.1086], city: 'vaishali', name: 'วัดป่ามหาวัน' },
    'Wat Thai Kusinara Chalermraj, Kushinagar': { ll: [26.7395, 83.8905], city: 'kushinagar', name: 'วัดไทยกุสินาราเฉลิมราชย์' },
    'Mahaparinirvana Temple, Kushinagar': { ll: [26.7413, 83.8885], city: 'kushinagar', name: 'มหาปรินิพพานวิหาร' },
    'Ramabhar Stupa, Kushinagar': { ll: [26.7380, 83.9045], city: 'kushinagar', name: 'มกุฏพันธนเจดีย์' },
    'Dona Stupa, Kushinagar': { ll: [26.7300, 83.8700], city: 'kushinagar', name: 'โทณพราหมณ์เจดีย์' },
    'Mathakuar Temple, Kushinagar': { ll: [26.7380, 83.8835], city: 'kushinagar', name: 'วิหารมถากัวร์' },
    '26.7332547,83.8954807': { city: 'kushinagar', name: 'หมู่บ้านอนุรุทวาร' },
    'Ramagrama Stupa, Nawalparasi, Nepal': { ll: [27.4997, 83.6807], city: 'ramagrama', name: 'รามสถูป' },
    'Wat Thai Lumbini, Nepal': { ll: [27.4890, 83.2770], city: 'lumbini', name: 'วัดไทยลุมพินี' },
    'Maya Devi Temple, Lumbini, Nepal': { ll: [27.4695, 83.2757], city: 'lumbini', name: 'วิหารมายาเทวี' },
    'Tilaurakot, Kapilvastu, Nepal': { ll: [27.5770, 83.0550], city: 'kapilavastu', name: 'พระราชวังกบิลพัสดุ์' },
    'Kudan, Kapilvastu, Nepal': { ll: [27.5470, 83.0740], city: 'kapilavastu', name: 'วัดนิโครธาราม' },
    'Wat Thai Jetavana Mahavihara, Shravasti': { ll: [27.5098, 82.0412], city: 'shravasti', name: 'วัดไทยเชตวันมหาวิหาร' },
    'Anathapindika Stupa, Shravasti': { ll: [27.5228, 82.0530], city: 'shravasti', name: 'บ้านอนาถบิณฑิกเศรษฐี' },
    'Angulimala Stupa, Shravasti': { ll: [27.5236, 82.0548], city: 'shravasti', name: 'บ้านองคุลิมาล' },
    'Gandhakuti, Jetavana, Shravasti': { ll: [27.5146, 82.0396], city: 'shravasti', name: 'พระมูลคันธกุฎี เชตวัน' },
    'Anandabodhi Tree, Jetavana, Shravasti': { ll: [27.5139, 82.0383], city: 'shravasti', name: 'อานันทโพธิ์' },
    'Purvaram, Shravasti': { ll: [27.5296, 82.0583], city: 'shravasti', name: 'วัดบุพพารามมหาวิหาร' },
    'แดนมหามงคลชัย สาวัตถี': { ll: [27.5070, 82.0300], city: 'shravasti', name: 'แดนมหามงคลชัย' },
    'วัดพระรามอโยธยา อินเดีย': { ll: [26.7950, 82.1940], city: 'ayodhya', name: 'วัดพระรามอโยธยา' },
    'Wat Thai Sarnath, Varanasi': { ll: [25.3760, 83.0215], city: 'sarnath', name: 'วัดไทยสารนาถ' },
    'Dhamek Stupa, Sarnath, Varanasi': { ll: [25.3811, 83.0245], city: 'sarnath', name: 'ป่าอิสิปตนมฤคทาย ธรรมเมกขสถูป' },
    'Suvarnabhumi Airport': { ll: [13.6900, 100.7501], city: 'bangkok', name: 'สนามบินสุวรรณภูมิ' },
    'วัดบึงทองหลาง': { ll: [13.7720, 100.6020], city: 'bangkok', name: 'วัดบึงทองหลาง' }
  };
  const latlng = (q) => {
    const p = PLACES[q] || {};
    if (p.ll) return p;
    const m = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/.exec(q || '');
    return m ? { ...p, ll: [parseFloat(m[1]), parseFloat(m[2])] } : null;
  };
  const shortDate = (d) => d.replace(/\s*\d{4}$/, '');

  // รวบรวมจุดตามลำดับเวลา
  const stops = []; // {day, ev, place, key}
  const missing = [];
  DAYS.forEach((d, i) => (d.events || []).forEach((e, j) => {
    const p = latlng(e.map);
    if (!p) { missing.push({ d, i, j, e }); return; }
    stops.push({ i, j, d, e, p, key: p.ll.join(',') });
  }));

  // สถานที่ไม่ซ้ำ (ลำดับตามการไปครั้งแรก)
  const places = new Map();
  stops.forEach((s) => {
    if (!places.has(s.key)) places.set(s.key, { p: s.p, visits: [], n: places.size + 1 });
    places.get(s.key).visits.push(s);
  });
  // เมืองตามลำดับเส้นทาง
  const cityOrder = [];
  const cityInfo = {};
  stops.forEach((s) => {
    const c = s.p.city;
    if (cityOrder[cityOrder.length - 1] !== c) cityOrder.push(c);
    (cityInfo[c] = cityInfo[c] || { days: new Set(), places: new Set() });
    cityInfo[c].days.add(s.i);
    cityInfo[c].places.add(s.key);
  });
  const dayRange = (set) => {
    const a = [...set].sort((x, y) => x - y);
    const f = shortDate(DAYS[a[0]].date), l = shortDate(DAYS[a[a.length - 1]].date);
    return a.length > 1 ? `${f} – ${l}` : f;
  };
  const evLink = (s) => `journey-of-faith.html#day-${s.i + 1}-${s.j + 1}`;
  const visitList = (vs) => vs.map((s) => `<li><a href="${evLink(s)}"><b>${esc(shortDate(s.d.date))} · ${esc(s.e.time || '')}</b> ${esc(s.e.title)}</a></li>`).join('');

  const activeDays = DAYS.map((d, i) => i).filter((i) => stops.some((s) => s.i === i));
  const countries = new Set(stops.map((s) => (s.p.city === 'bangkok' ? 'ไทย' : ['lumbini', 'kapilavastu', 'ramagrama'].includes(s.p.city) ? 'เนปาล' : 'อินเดีย')));

  app.innerHTML = `
    <p class="jmap-intro">เส้นทางแสวงบุญตั้งแต่ ${esc(DAYS[0].date)} ถึง ${esc(DAYS[DAYS.length - 1].date)} ตามกำหนดการในไทม์ไลน์ แตะหมุดเพื่อดูกิจกรรม หรือเลือกวันด้านล่าง</p>
    <div class="jmap-stats">
      <div><b>${DAYS.length}</b><span>วัน</span></div>
      <div><b>${places.size}</b><span>สถานที่</span></div>
      <div><b>${cityOrder.filter((c, k) => cityOrder.indexOf(c) === k).length}</b><span>เมือง</span></div>
      <div><b>${countries.size}</b><span>ประเทศ</span></div>
    </div>
    <div class="jmap-chips" role="tablist">
      <button type="button" class="jmap-chip is-on" data-day="all">ทั้งหมด</button>
      ${activeDays.map((i) => `<button type="button" class="jmap-chip" data-day="${i}">${esc(shortDate(DAYS[i].date))}</button>`).join('')}
    </div>
    <div class="jmap-wrap"><div id="jmap"></div></div>
    <p class="jmap-legend"><span class="lg lg--day"></span> เส้นทางในแต่ละวัน <span class="lg lg--move"></span> เดินทางข้ามเมือง <span class="lg lg--fly"></span> เที่ยวบิน</p>
    <div id="jmap-panel" class="jmap-panel"></div>
    <p class="jmap-note">ตำแหน่งบนแผนที่เป็นตำแหน่งโดยประมาณ เส้นทางเป็นเส้นตรงเชื่อมระหว่างจุด ไม่ใช่เส้นถนนจริง${missing.length ? `<br>ยังไม่มีพิกัด: ${missing.map((m) => esc(m.e.place.replace(/^ณ\s*/, '') || m.e.title) + ' (' + esc(shortDate(m.d.date)) + ')').join(', ')}` : ''}</p>
    <a class="jmap-back" href="journey-of-faith.html">← กลับไปที่ไทม์ไลน์</a>`;

  if (!window.L) {
    document.getElementById('jmap').innerHTML = '<p class="jmap-fail">โหลดแผนที่ไม่สำเร็จ ลองรีเฟรชหน้าอีกครั้ง</p>';
    return;
  }
  const L = window.L;
  const map = L.map('jmap', { zoomControl: true, zoomSnap: 0.25, scrollWheelZoom: false, tap: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);

  // เส้นทาง: ในวันเดียวกัน = เส้นทึบสีทอง, ข้ามวัน/ข้ามเมือง = เส้นประสีเขียว, ระยะไกลมาก = เที่ยวบิน (เส้นโค้ง)
  const dist = (a, b) => {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLng = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  const curve = (a, b) => {
    const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const off = [-(b[1] - a[1]) * 0.18, (b[0] - a[0]) * 0.18];
    const c = [mid[0] + off[0], mid[1] + off[1]];
    const pts = [];
    for (let t = 0; t <= 1.0001; t += 0.05) pts.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]]);
    return pts;
  };
  const segs = []; // {i, layer}
  for (let k = 1; k < stops.length; k++) {
    const a = stops[k - 1], b = stops[k];
    if (a.key === b.key) continue;
    const km = dist(a.p.ll, b.p.ll);
    let layer;
    if (km > 700) layer = L.polyline(curve(a.p.ll, b.p.ll), { color: '#1f4a37', weight: 2.5, dashArray: '2 8', lineCap: 'round', opacity: .85 });
    else if (a.i === b.i && a.p.city === b.p.city) layer = L.polyline([a.p.ll, b.p.ll], { color: '#b8913a', weight: 4, opacity: .9, lineCap: 'round' });
    else layer = L.polyline([a.p.ll, b.p.ll], { color: '#1f4a37', weight: 3, dashArray: '8 7', opacity: .75 });
    layer.addTo(map);
    segs.push({ i: b.i, from: a.i, layer, base: layer.options.weight });
  }

  // หมุดเมือง (ระยะไกล) และหมุดสถานที่ (ระยะใกล้)
  const cityLayer = L.layerGroup();
  const placeLayer = L.layerGroup();
  const seenCity = [];
  cityOrder.forEach((c) => { if (!seenCity.includes(c)) seenCity.push(c); });
  seenCity.forEach((c, k) => {
    const info = cityInfo[c];
    const pts = [...info.places].map((key) => places.get(key).p.ll);
    const ll = pts.length ? [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length] : CITIES[c].ll;
    const icon = L.divIcon({ className: 'jm-city', html: `<span class="jm-city__n">${k + 1}</span><span class="jm-city__t">${esc(CITIES[c].name)}<small>${esc(dayRange(info.days))}</small></span>`, iconSize: null, iconAnchor: [15, 15] });
    const vs = stops.filter((s) => s.p.city === c);
    L.marker(ll, { icon, riseOnHover: true }).bindPopup(`<div class="jm-pop"><h3>${esc(CITIES[c].name)}</h3><p>${esc(dayRange(info.days))} · ${info.places.size} สถานที่</p><button type="button" class="jm-zoom" data-city="${c}">ซูมดูสถานที่ ›</button></div>`, { maxWidth: 260 }).addTo(cityLayer);
    cityInfo[c].bounds = L.latLngBounds(vs.map((s) => s.p.ll));
  });
  places.forEach((pl) => {
    const icon = L.divIcon({ className: 'jm-pin', html: `<span><i>${pl.n}</i></span>`, iconSize: [28, 28], iconAnchor: [14, 28], popupAnchor: [0, -26] });
    const nm = pl.p.name || pl.visits[0].e.place || pl.visits[0].e.title;
    const gm = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(pl.visits[0].e.map);
    L.marker(pl.p.ll, { icon }).bindPopup(`<div class="jm-pop"><h3>${pl.n}. ${esc(nm)}</h3><ul>${visitList(pl.visits)}</ul><a class="jm-gm" href="${gm}" target="_blank" rel="noopener">เปิดใน Google Maps</a></div>`, { maxWidth: 280 }).addTo(placeLayer);
  });
  // ปุ่มขยายแผนที่เต็มจอ
  const wrap = app.querySelector('.jmap-wrap');
  const FS_IN = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const FS_OUT = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  let fsBtn;
  const setFull = (on) => {
    wrap.classList.toggle('is-full', on);
    document.documentElement.classList.toggle('jmap-lock', on);
    fsBtn.innerHTML = on ? FS_OUT : FS_IN;
    fsBtn.title = on ? 'ย่อแผนที่' : 'ขยายเต็มจอ';
    fsBtn.setAttribute('aria-label', fsBtn.title);
    setTimeout(() => map.invalidateSize(), 60);
  };
  const FsControl = L.Control.extend({
    options: { position: 'topright' },
    onAdd() {
      const box = L.DomUtil.create('div', 'leaflet-bar jm-fs');
      fsBtn = L.DomUtil.create('a', '', box);
      fsBtn.href = '#';
      fsBtn.setAttribute('role', 'button');
      fsBtn.innerHTML = FS_IN;
      fsBtn.title = 'ขยายเต็มจอ';
      fsBtn.setAttribute('aria-label', fsBtn.title);
      L.DomEvent.disableClickPropagation(box);
      L.DomEvent.on(fsBtn, 'click', (ev) => { L.DomEvent.preventDefault(ev); setFull(!wrap.classList.contains('is-full')); });
      return box;
    }
  });
  map.addControl(new FsControl());
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && wrap.classList.contains('is-full')) setFull(false); });

  const syncLayers = () => {
    map.getContainer().classList.toggle('jm-far', map.getZoom() < 7.75);
    if (map.getZoom() >= 11) { map.removeLayer(cityLayer); placeLayer.addTo(map); }
    else { map.removeLayer(placeLayer); cityLayer.addTo(map); }
  };
  map.on('zoomend', syncLayers);
  map.on('popupopen', (ev) => {
    const b = ev.popup.getElement() && ev.popup.getElement().querySelector('.jm-zoom');
    if (b) b.addEventListener('click', () => { map.closePopup(); map.fitBounds(cityInfo[b.dataset.city].bounds.pad(0.25), { maxZoom: 15 }); });
  });

  // แผงรายละเอียดใต้แผนที่
  const panel = document.getElementById('jmap-panel');
  const overview = () => `
    <h2 class="jmap-panel__h">ลำดับเส้นทาง</h2>
    <ol class="jmap-route">${seenCity.map((c) => `<li><button type="button" data-city="${c}"><b>${esc(CITIES[c].name)}</b><span>${esc(dayRange(cityInfo[c].days))} · ${cityInfo[c].places.size} สถานที่</span></button></li>`).join('')}</ol>`;
  const dayPanel = (i) => {
    const vs = stops.filter((s) => s.i === i);
    const miss = missing.filter((m) => m.i === i);
    const all = [...vs.map((s) => ({ j: s.j, e: s.e, n: places.get(s.key).n })), ...miss.map((m) => ({ j: m.j, e: m.e, n: null }))].sort((a, b) => a.j - b.j);
    return `
      <h2 class="jmap-panel__h">${esc(DAYS[i].date)} <small>วันที่ ${i + 1} ของการเดินทาง</small></h2>
      <ol class="jmap-day">${all.map((x) => `<li><a href="journey-of-faith.html#day-${i + 1}-${x.j + 1}"><span class="jmap-day__n"><i>${x.n || '–'}</i></span><span><b>${esc(x.e.time || '')}</b> ${esc(x.e.title)}${x.e.place ? `<small>${esc(x.e.place)}</small>` : ''}</span></a></li>`).join('')}</ol>`;
  };
  const allBounds = L.latLngBounds(stops.filter((s) => s.p.city !== 'bangkok').map((s) => s.p.ll));
  const show = (day) => {
    app.querySelectorAll('.jmap-chip').forEach((b) => b.classList.toggle('is-on', b.dataset.day === String(day)));
    segs.forEach((g) => {
      const on = day === 'all' || g.i === day || (g.from === day);
      g.layer.setStyle({ opacity: on ? (g.layer.options.color === '#b8913a' ? .95 : .8) : .15, weight: day !== 'all' && g.i === day ? g.base + 1.5 : g.base });
    });
    if (day === 'all') {
      map.fitBounds(allBounds, { paddingTopLeft: [24, 30], paddingBottomRight: [80, 30] });
      panel.innerHTML = overview();
    } else {
      const pts = stops.filter((s) => s.i === day).map((s) => s.p.ll);
      if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.3), { maxZoom: 15 });
      panel.innerHTML = dayPanel(day);
    }
  };
  app.querySelector('.jmap-chips').addEventListener('click', (ev) => {
    const b = ev.target.closest('.jmap-chip');
    if (!b) return;
    show(b.dataset.day === 'all' ? 'all' : Number(b.dataset.day));
    b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  });
  panel.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-city]');
    if (!b) return;
    map.fitBounds(cityInfo[b.dataset.city].bounds.pad(0.25), { maxZoom: 15 });
    document.getElementById('jmap').scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  show('all');
  syncLayers();
})();
