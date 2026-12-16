/*
 * แสดงการ์ดประวัติ (ใช้ร่วมกันทั้งหน้าพระเถรานุเถระ พระนวกะโพธิ และแม่ชีพรหมโพธิ)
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
    const rows = await window.YB.load(`select=code,sort,data,updated_at&section=eq.${section}&order=sort`);
    if (rows && rows.length) {
      const blank = window.PROFILES[0] || {};
      const isElderPage = window.PROFILE_KIND === 'elder';
      window.PROFILES = rows.map((r) => {
        const m = {};
        Object.keys(blank).forEach((k) => { m[k] = ''; });
        Object.assign(m, r.data || {});
        if (m.birthday) {
          m.age = window.YB.age(m.birthday);
          m.birthday = window.YB.thaiDate(m.birthday);
        }
        if (!m.name && !isElderPage) m.name = blank.name || '';
        m.code = isElderPage ? '' : r.code.replace(/^([A-Z])(\d)/, '$1 $2');
        m.key = r.code.toLowerCase();
        m.isNew = !!(r.updated_at && (r.data.name || r.data.rank) && Date.now() - new Date(r.updated_at) < window.YB.NEW_DAYS * 864e5);
        // พระอุปัชฌาย์ / พระกรรมวาจาจารย์ / พระอนุสาวนาจารย์ (รหัส T-…) แสดงตำแหน่งเป็นป้ายเหนือรูป
        m.badge = (r.data && r.data.badge) || (/^T-/.test(r.code) && r.data && r.data.role) || '';
        return m;
      });
    }
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const val = (v) => v ? esc(v) : '<span class="profile__empty">…</span>';
  const pic = (src, label, cls, text) => src
    ? `<img class="profile__pic ${cls}" src="${/^https:\/\//.test(src) ? esc(src) : '../images/' + esc(src)}" alt="${label}" loading="lazy">`
    : `<div class="profile__pic ${cls} is-empty"><span class="profile__icon" aria-hidden="true"></span><span class="profile__pictext">${text}</span></div>`;
  const bday = (label, m) => `<div class="profile__row"><dt>${label}</dt><dd>${val(m.birthday)}${m.age != null ? `<span class="profile__age">อายุ ${m.age} ปี</span>` : ''}</dd></div>`;
  const row = (label, v) => `<div class="profile__row"><dt>${label}</dt><dd>${val(v)}</dd></div>`;

  const isElder = window.PROFILE_KIND === 'elder';
  const ICON_PHONE = '<svg class="contact__icon" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="16" fill="#2e9b4f"/><path fill="#fff" d="M12.1 8.6c.5-.2 1 0 1.3.4l1.6 2.6c.3.5.2 1.1-.2 1.5l-1.2 1.1c.8 1.7 2.2 3.1 3.9 3.9l1.1-1.2c.4-.4 1-.5 1.5-.2l2.6 1.6c.4.3.6.8.4 1.3l-.6 1.9c-.2.6-.8 1-1.4 1C14.6 22.2 9.8 17.4 9.4 10.9c0-.6.4-1.2 1-1.4z"/></svg>';
  const ICON_LINE = '<svg class="contact__icon" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#06c755"/><path fill="#fff" d="M16 7.5c-5.2 0-9.4 3.4-9.4 7.6 0 3.8 3.3 6.9 7.8 7.5.3.1.7.2.8.5.1.2.1.6 0 .8l-.1.8c0 .2-.2.9.8.5s5.4-3.2 7.4-5.4c1.4-1.5 2-3 2-4.7 0-4.2-4.2-7.6-9.3-7.6z"/><path fill="#06c755" d="M11 17.4h-1.9v-4.1a.4.4 0 0 0-.8 0v4.5c0 .2.2.4.4.4H11a.4.4 0 0 0 0-.8zm1.6-4.5a.4.4 0 0 0-.4.4v4.5a.4.4 0 0 0 .8 0v-4.5a.4.4 0 0 0-.4-.4zm4.6 0a.4.4 0 0 0-.4.4v2.8l-2.3-3a.4.4 0 0 0-.7.2v4.5a.4.4 0 0 0 .8 0V15l2.3 3.1c.1.1.2.2.3.2h.1a.4.4 0 0 0 .3-.4v-4.5a.4.4 0 0 0-.4-.4zm4.1 3.6h-1.9v-.9h1.9a.4.4 0 0 0 0-.8h-1.9v-.9h1.9a.4.4 0 0 0 0-.8H19a.4.4 0 0 0-.4.4v4.5c0 .2.2.4.4.4h2.3a.4.4 0 0 0 0-.8z"/></svg>';
  const editLink = (m) => m.key ? `<a class="profile__edit" href="../entry/?c=${encodeURIComponent(m.key.toUpperCase())}">✎ กรอก / แก้ไขประวัตินี้</a>` : '';
  window.PROFILES.forEach((m, i) => { m.code = m.code || ''; m.id = m.key || (m.code ? m.code.replace(/\s+/g, '').toLowerCase() : 'p' + (i + 1)); });

  // แบบฟอร์มพระเถรานุเถระ
  const elderCard = (m) => `
    <article class="profile is-elder" id="${esc(m.id)}">${m.isNew ? '<span class="profile__new">ใหม่</span>' : ''}
      <div class="profile__top">
        <div class="profile__pics">
          ${m.badge ? `<p class="profile__code is-role">${esc(m.badge)}</p>` : m.code ? `<p class="profile__code">${esc(m.code)}</p>` : ''}
          ${pic(m.photo, 'ภาพถ่ายพระเถระคู่กับเครื่องยศสมณศักดิ์', 'is-main', '<span>ภาพถ่ายพระเถระ</span><span>คู่กับเครื่องยศ</span><span>สมณศักดิ์</span>')}
        </div>
        <div class="profile__info">
          <h2 class="profile__name fit">${esc(m.rank || m.name || 'พระ …')}</h2>
          <dl class="profile__list">
            ${row('สมณศักดิ์ / ราชทินนาม <small>(ถ้ามี)</small>', m.rank)}
            ${row('ชื่อและฉายาทางธรรม', m.name)}
            ${bday('วันคล้ายวันเกิด', m)}
            ${row('วัดที่สังกัด', m.temple)}
            ${row('ตำแหน่งทางคณะสงฆ์ <small>(ถ้ามี)</small>', m.position)}
            ${row('บทบาทหน้าที่ในหลักสูตร', m.role)}
          </dl>
        </div>
      </div>
      <div class="profile__group">
        ${pic(m.photoGroup, 'ภาพหมู่พระเถระกับคณะสงฆ์', 'is-group', '<span>ภาพหมู่พระเถระ</span><span>กับคณะสงฆ์</span>')}
        <p class="profile__caption"><span>“ผู้จุดประทีปแห่งปัญญา</span><span>ผู้เมตตานำพาสู่เส้นทางธรรม”</span></p>
      </div>
      ${editLink(m)}
    </article>`;

  list.innerHTML = window.PROFILES.map((m) => isElder ? elderCard(m) : `
    <article class="profile" id="${esc(m.id)}">${m.isNew ? '<span class="profile__new">ใหม่</span>' : ''}
      <div class="profile__top">
        <div class="profile__pics">
          <p class="profile__code">${esc(m.code)}</p>
          ${pic(m.photo, 'ภาพขณะครองสมณเพศ', 'is-main', '<span>ภาพขณะ</span><span>ครองสมณเพศ</span>')}
          ${pic(m.photoBefore, 'ภาพก่อนอุปสมบท', 'is-before', '<span>ภาพก่อน</span><span>อุปสมบท</span>')}
        </div>
        <div class="profile__info">
          <h2 class="profile__name fit">${val(m.name)}</h2>
          <p class="profile__dhamma"><span class="profile__dhamma-label">ฉายาทางธรรม</span><span class="profile__dhamma-name fit">${val(m.dhammaName)}</span></p>
          <dl class="profile__list">
            ${row('ชื่อ–นามสกุลเดิม', m.formerName)}
            ${row('ชื่อเล่น', m.nickname)}
            ${bday('วันเกิด', m)}
            ${row('ภูมิลำเนา', m.hometown)}
            ${row(list.dataset.occupationLabel || 'อาชีพก่อนอุปสมบท', m.occupation)}
            ${row('สถานที่ทำงาน', m.workplace)}
            ${row('แรงบันดาลใจในการบวช', m.inspiration)}
            <div class="profile__row">
              <dt>ช่องทางติดต่อ <small>(ตามความสมัครใจ)</small></dt>
              <dd class="profile__contact">
                ${m.phone
                  ? `<a class="contact contact--phone" href="tel:${esc(String(m.phone).replace(/[^\d+]/g, ''))}" aria-label="โทร ${esc(m.phone)}">${ICON_PHONE}<span>${esc(m.phone)}</span></a>`
                  : `<span class="contact is-empty">${ICON_PHONE}<span class="profile__empty">…</span></span>`}
                ${m.line
                  ? `<button type="button" class="contact contact--line" data-copy="${esc(m.line)}" aria-label="คัดลอกไอดีไลน์ ${esc(m.line)}">${ICON_LINE}<span>${esc(m.line)}</span></button>`
                  : `<span class="contact is-empty">${ICON_LINE}<span class="profile__empty">…</span></span>`}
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

  // แตะไอคอนไลน์ = คัดลอกไอดี
  const toast = (text) => {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add('is-on');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => t.classList.remove('is-on'), 2200);
  };
  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  };
  list.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-copy]');
    if (b) {
      const ok = await copy(b.dataset.copy);
      toast(ok ? `คัดลอกไอดีไลน์ “${b.dataset.copy}” แล้ว` : `ไอดีไลน์: ${b.dataset.copy}`);
      return;
    }
    // แตะรูป = ดูภาพใหญ่
    const img = e.target.closest('img.profile__pic');
    if (img) {
      const box = document.createElement('div');
      box.className = 'lightbox';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', img.alt);
      box.innerHTML = `<img src="${img.src}" alt="${esc(img.alt)}"><button type="button" class="lightbox__close" aria-label="ปิด">×</button>`;
      const close = () => { box.remove(); document.body.classList.remove('no-scroll'); document.removeEventListener('keydown', onKey); };
      const onKey = (ev) => { if (ev.key === 'Escape') close(); };
      box.addEventListener('click', close);
      document.addEventListener('keydown', onKey);
      document.body.appendChild(box);
      document.body.classList.add('no-scroll');
    }
  });

  // แสดงประวัติทีละรูป พร้อมปุ่ม ก่อนหน้า / ถัดไป (จำหน้าไว้ในลิงก์ เช่น #m5)
  const cards = [...list.querySelectorAll('.profile')];
  const pager = document.getElementById('pager');
  const count = pager.querySelector('.pager__count');
  const [prev, next] = pager.querySelectorAll('.pager__btn');
  let cur = 0;
  // ย่อขนาดตัวอักษรอัตโนมัติให้ชื่อพอดีหนึ่งบรรทัด
  const fit = (card) => {
    card.querySelectorAll('.fit').forEach((el) => {
      el.style.fontSize = '';
      let size = parseFloat(getComputedStyle(el).fontSize);
      const min = 12;
      while (el.scrollWidth > el.clientWidth + 1 && size > min) {
        size -= 0.5;
        el.style.fontSize = size + 'px';
      }
    });
  };
  window.addEventListener('resize', () => { if (cards[cur]) fit(cards[cur]); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (cards[cur]) fit(cards[cur]); });
  const show = (i, scroll) => {
    cur = Math.max(0, Math.min(cards.length - 1, i));
    cards.forEach((c, n) => { c.hidden = n !== cur; });
    count.textContent = `${cur + 1} / ${cards.length}`;
    fit(cards[cur]);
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

  // ช่องค้นหา: พิมพ์รหัส (M 9 หรือ 9) ชื่อ ฉายา ชื่อเดิม ชื่อเล่น หรือจังหวัด (ภูมิลำเนา) แล้วแตะผลลัพธ์เพื่อไปที่ประวัตินั้น
  const form = document.getElementById('search');
  const input = document.getElementById('search-input');
  const results = document.getElementById('results');
  const norm = (t) => String(t || '').toLowerCase().replace(/\s+/g, '');
  const people = window.PROFILES.map((m, i) => ({
    i, m,
    num: m.code.replace(/\D/g, ''),
    text: norm([m.code, m.name, m.dhammaName, m.formerName, m.nickname, m.rank, m.temple, m.hometown, m.occupation, m.workplace].join(' ')),
    home: norm(m.hometown),
    work: norm([m.occupation, m.workplace].join(' '))
  }));
  const find = (q) => {
    const n = norm(q).replace(/^(จังหวัด|จ\.)/, '');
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
  // บอกว่าเจอจากภูมิลำเนาหรือที่ทำงาน
  const placeOf = (p) => {
    const n = norm(input.value).replace(/^(จังหวัด|จ\.)/, '');
    if (!n) return '';
    if (p.home.includes(n)) return 'ภูมิลำเนา: ' + p.m.hometown;
    if (p.work.includes(n)) return 'ที่ทำงาน: ' + [p.m.workplace, p.m.occupation].filter((x) => norm(x).includes(n)).join(' ');
    return '';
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
          <span class="results__name">${esc(p.m.rank || p.m.name)}${p.m.nickname ? ' (' + esc(p.m.nickname) + ')' : ''}${placeOf(p) ? `<span class="results__home">${esc(placeOf(p))}</span>` : ''}</span>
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
