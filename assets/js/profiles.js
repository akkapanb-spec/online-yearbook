/*
 * แสดงการ์ดประวัติ (ใช้ร่วมกันทั้งหน้าพระเถรานุเถระ พระนวกโพธิ และแม่ชีพรหมโพธิ)
 * ข้อมูลมาจาก window.PROFILES ในไฟล์ข้อมูลของแต่ละหน้า
 * หน้าพระเถรานุเถระใช้แบบฟอร์มของตัวเอง (window.PROFILE_KIND = 'elder')
 */
(async function () {
  const list = document.getElementById('profiles');
  if (!list) return;

  // ดึงข้อมูลล่าสุดจากฐานข้อมูล ถ้าต่อไม่ได้ใช้ข้อมูลในไฟล์แทน
  const section = list.dataset.section;
  if (section && window.YB) {
    list.innerHTML = '<p class="profiles__loading">กำลังโหลดข้อมูล…</p>';
    const rows = await window.YB.load(`select=code,sort,data&section=eq.${section}&order=sort`);
    if (rows && rows.length) {
      // ปุ่มกรอกประวัติด้วยตนเอง (แสดงเฉพาะเมื่อเชื่อมต่อฐานข้อมูลได้)
      const intro = document.querySelector('.page-intro');
      if (intro) intro.insertAdjacentHTML('afterend', `<p class="entry-cta"><a class="btn-line" href="../entry/?s=${section}">✎ กรอก / แก้ไขประวัติของท่าน</a></p>`);
      const blank = window.PROFILES[0] || {};
      const isElderPage = window.PROFILE_KIND === 'elder';
      window.PROFILES = rows.map((r) => {
        const m = {};
        Object.keys(blank).forEach((k) => { m[k] = ''; });
        Object.assign(m, r.data || {});
        if (m.birthday) m.birthday = window.YB.thaiDate(m.birthday);
        if (!m.name && !isElderPage) m.name = blank.name || '';
        m.code = isElderPage ? '' : r.code.replace(/^([A-Z])(\d)/, '$1 $2');
        m.key = r.code.toLowerCase();
        return m;
      });
    }
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const val = (v) => v ? esc(v) : '<span class="profile__empty">…</span>';
  const pic = (src, label, cls, text) => src
    ? `<img class="profile__pic ${cls}" src="${/^https:\/\//.test(src) ? esc(src) : '../images/' + esc(src)}" alt="${label}" loading="lazy">`
    : `<div class="profile__pic ${cls} is-empty"><span class="profile__icon" aria-hidden="true"></span><span class="profile__pictext">${text}</span></div>`;
  const row = (label, v) => `<div class="profile__row"><dt>${label}</dt><dd>${val(v)}</dd></div>`;

  const isElder = window.PROFILE_KIND === 'elder';
  const editLink = (m) => m.key ? `<a class="profile__edit" href="../entry/?c=${encodeURIComponent(m.key.toUpperCase())}">✎ กรอก / แก้ไขประวัตินี้</a>` : '';
  window.PROFILES.forEach((m, i) => { m.code = m.code || ''; m.id = m.key || (m.code ? m.code.replace(/\s+/g, '').toLowerCase() : 'p' + (i + 1)); });

  // แบบฟอร์มพระเถรานุเถระ
  const elderCard = (m) => `
    <article class="profile is-elder" id="${esc(m.id)}">
      <div class="profile__top">
        <div class="profile__pics">
          ${m.code ? `<p class="profile__code">${esc(m.code)}</p>` : ''}
          ${pic(m.photo, 'ภาพถ่ายพระเถระคู่กับเครื่องยศสมณศักดิ์', 'is-main', '<span>ภาพถ่ายพระเถระ</span><span>คู่กับเครื่องยศ</span><span>สมณศักดิ์</span>')}
        </div>
        <div class="profile__info">
          <h2 class="profile__name">${esc(m.rank || m.name || 'พระ …')}</h2>
          <dl class="profile__list">
            ${row('สมณศักดิ์ / ราชทินนาม <small>(ถ้ามี)</small>', m.rank)}
            ${row('ชื่อและฉายาทางธรรม', m.name)}
            ${row('วันคล้ายวันเกิด', m.birthday)}
            ${row('วัดที่สังกัด', m.temple)}
            ${row('ตำแหน่งทางคณะสงฆ์ <small>(ถ้ามี)</small>', m.position)}
            ${row('บทบาทหน้าที่ในหลักสูตร', m.role)}
          </dl>
        </div>
      </div>
      <div class="profile__group">
        ${pic(m.photoGroup, 'ภาพหมู่พระเถระกับคณะสงฆ์', 'is-group', '<span>ภาพหมู่พระเถระ</span><span>กับคณะสงฆ์</span>')}
      </div>
      ${editLink(m)}
    </article>`;

  list.innerHTML = window.PROFILES.map((m) => isElder ? elderCard(m) : `
    <article class="profile" id="${esc(m.id)}">
      <div class="profile__top">
        <div class="profile__pics">
          <p class="profile__code">${esc(m.code)}</p>
          ${pic(m.photo, 'ภาพขณะครองสมณเพศ', 'is-main', '<span>ภาพขณะ</span><span>ครองสมณเพศ</span>')}
          ${pic(m.photoBefore, 'ภาพก่อนอุปสมบท', 'is-before', '<span>ภาพก่อน</span><span>อุปสมบท</span>')}
        </div>
        <div class="profile__info">
          <h2 class="profile__name">${val(m.name)}</h2>
          <p class="profile__dhamma">ฉายาทางธรรม: ${val(m.dhammaName)}</p>
          <dl class="profile__list">
            ${row('ชื่อ–นามสกุลเดิม', m.formerName)}
            ${row('ชื่อเล่น', m.nickname)}
            ${row('วันเกิด', m.birthday)}
            ${row('ภูมิลำเนา', m.hometown)}
            ${row(list.dataset.occupationLabel || 'อาชีพก่อนอุปสมบท', m.occupation)}
            ${row('แรงบันดาลใจในการบวช', m.inspiration)}
            <div class="profile__row">
              <dt>ช่องทางติดต่อ <small>(ตามความสมัครใจ)</small></dt>
              <dd class="profile__contact">
                <span>โทร.: ${val(m.phone)}</span>
                <span>ไอดีไลน์: ${val(m.line)}</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>
      <blockquote class="profile__quote">
        <p><span>“สิ่งที่มีค่าที่สุด</span><span>ที่ได้รับจาก</span><span>การเดินทางครั้งนี้…”</span></p>
        <p class="profile__answer">${m.quote ? esc(m.quote) : 'ข้อความจากเจ้าของประวัติ'}</p>
      </blockquote>
      ${editLink(m)}
    </article>`).join('');

  // แสดงประวัติทีละรูป พร้อมปุ่ม ก่อนหน้า / ถัดไป (จำหน้าไว้ในลิงก์ เช่น #m5)
  const cards = [...list.querySelectorAll('.profile')];
  const pager = document.getElementById('pager');
  const count = pager.querySelector('.pager__count');
  const [prev, next] = pager.querySelectorAll('.pager__btn');
  let cur = 0;
  const show = (i, scroll) => {
    cur = Math.max(0, Math.min(cards.length - 1, i));
    cards.forEach((c, n) => { c.hidden = n !== cur; });
    count.textContent = `${cur + 1} / ${cards.length}`;
    prev.disabled = cur === 0;
    next.disabled = cur === cards.length - 1;
    if (scroll) list.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const fromHash = () => {
    const i = cards.findIndex((c) => '#' + c.id === location.hash);
    return i < 0 ? 0 : i;
  };
  pager.addEventListener('click', (e) => {
    const b = e.target.closest('[data-step]');
    if (!b) return;
    show(cur + Number(b.dataset.step), true);
    try { history.replaceState(null, '', '#' + cards[cur].id); } catch (err) { /* ไม่เป็นไร */ }
  });
  document.addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input')) return;
    if (e.key === 'ArrowRight') next.click();
    if (e.key === 'ArrowLeft') prev.click();
  });
  window.addEventListener('hashchange', () => show(fromHash(), false));

  // ช่องค้นหา: พิมพ์รหัส (M 9 หรือ 9) ชื่อ ฉายา ชื่อเดิม หรือชื่อเล่น แล้วแตะผลลัพธ์เพื่อไปที่ประวัตินั้น
  const form = document.getElementById('search');
  const input = document.getElementById('search-input');
  const results = document.getElementById('results');
  const norm = (t) => String(t || '').toLowerCase().replace(/\s+/g, '');
  const people = window.PROFILES.map((m, i) => ({
    i, m,
    num: m.code.replace(/\D/g, ''),
    text: norm([m.code, m.name, m.dhammaName, m.formerName, m.nickname, m.rank, m.temple].join(' '))
  }));
  const find = (q) => {
    const n = norm(q);
    if (!n) return [];
    const digits = n.replace(/^[a-z]/, '');
    if (/^\d+$/.test(digits)) {
      const exact = people.filter((p) => p.num === digits);
      if (exact.length) return exact;
    }
    return people.filter((p) => p.text.includes(n));
  };
  const go = (i) => {
    show(i, true);
    try { history.replaceState(null, '', '#' + cards[i].id); } catch (err) { /* ไม่เป็นไร */ }
    results.hidden = true;
    input.blur();
  };
  const render = () => {
    const q = input.value.trim();
    if (!q) { results.hidden = true; results.innerHTML = ''; return; }
    const found = find(q);
    results.hidden = false;
    results.innerHTML = found.length
      ? `<p class="results__head">พบ ${found.length} รายการ</p>` + found.map((p) => `
        <button type="button" class="results__item" data-i="${p.i}">
          ${p.m.code ? `<span class="results__code">${esc(p.m.code)}</span>` : ''}
          <span class="results__name">${esc(p.m.rank || p.m.name)}${p.m.nickname ? ' (' + esc(p.m.nickname) + ')' : ''}</span>
        </button>`).join('')
      : '<p class="results__head">ไม่พบรายชื่อที่ค้นหา</p>';
  };
  input.addEventListener('input', render);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const found = find(input.value);
    if (found.length === 1) go(found[0].i); else render();
  });
  results.addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (b) go(Number(b.dataset.i));
  });
  show(fromHash(), false);
})();
