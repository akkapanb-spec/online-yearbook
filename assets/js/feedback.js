/*
 * หัวข้อ 08 ความคิดเห็น / ข้อเสนอแนะ / คำชื่นชม
 * ข้อความเก็บที่ Supabase ตาราง yb_comments (เขียนผ่านฟังก์ชัน yearbook-save)
 * ปุ่ม "เห็นด้วย" กดได้ครั้งเดียวต่อเครื่อง (จำไว้ใน localStorage) กดซ้ำเพื่อยกเลิก
 */
(function () {
  const YB = window.YB;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const KINDS = {
    comment: { icon: '💬', label: 'ความคิดเห็น' },
    suggest: { icon: '💡', label: 'ข้อเสนอแนะ' },
    praise: { icon: '🙏', label: 'คำชื่นชม' }
  };
  const ICON_AGREE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2 21h3.5V9H2v12zm20-10.5c0-1.1-.9-2-2-2h-6.3l1-4.6v-.3c0-.4-.2-.8-.4-1.1L13.2 1 6.6 7.6c-.4.4-.6.9-.6 1.4V19c0 1.1.9 2 2 2h9c.8 0 1.5-.5 1.8-1.2l3-7.1c.1-.2.2-.5.2-.7v-1.5z"/></svg>';
  const STORE = 'yb-agreed';
  const agreed = new Set(JSON.parse(localStorage.getItem(STORE) || '[]'));
  const saveAgreed = () => localStorage.setItem(STORE, JSON.stringify([...agreed]));
  let all = []; // ความเห็นหลัก
  let replies = {}; // คำตอบกลับ แยกตาม parent_id
  const openForms = new Set(); // ความเห็นที่เปิดช่องตอบกลับอยู่
  const drafts = {}; // ข้อความที่พิมพ์ค้างไว้ในช่องตอบกลับ
  let filter = '';

  const dateTh = (t) => {
    const d = new Date(t);
    const m = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'][d.getMonth()];
    return `${d.getDate()} ${m} ${d.getFullYear() + 543} · ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')} น.`;
  };

  const renderStats = () => {
    const count = (k) => all.filter((c) => !k || c.kind === k).length;
    $('fb-stats').innerHTML = [['', 'ทั้งหมด', '']].concat(Object.keys(KINDS).map((k) => [k, KINDS[k].label, KINDS[k].icon]))
      .map(([k, label, icon]) => `<button type="button" role="tab" data-k="${k}" aria-selected="${filter === k}">${icon} ${label} <b>${count(k)}</b></button>`).join('');
  };
  const render = () => {
    renderStats();
    const rows = all.filter((c) => !filter || c.kind === filter);
    $('fb-list').innerHTML = rows.length ? rows.map((c) => {
      const k = KINDS[c.kind] || KINDS.comment;
      const on = agreed.has(c.id);
      const fresh = Date.now() - new Date(c.created_at) < YB.NEW_DAYS * 864e5;
      const rs = replies[c.id] || [];
      return `<article class="fb-item is-${esc(c.kind)}" id="c-${Number(c.id)}">
        <header class="fb-item__head">
          <span class="fb-item__kind">${k.icon} ${k.label}${fresh ? ' <span class="profile__new">ใหม่</span>' : ''}</span>
          <span class="fb-item__date">${dateTh(c.created_at)}</span>
        </header>
        ${c.message ? `<p class="fb-item__msg">${esc(c.message)}</p>` : ''}
        ${(c.photos || []).length ? `<div class="fb-item__pics">${c.photos.map((u, j) => `<img src="${esc(u)}" alt="รูปที่ ${j + 1}" loading="lazy">`).join('')}</div>` : ''}
        <footer class="fb-item__foot">
          <span class="fb-item__name">${c.name ? '— ' + esc(c.name) : '— ไม่ระบุชื่อ'}</span>
          <span class="fb-item__acts">
            <button type="button" class="fb-reply-btn" data-reply="${c.id}" aria-expanded="${openForms.has(c.id)}">💬 ตอบกลับ${rs.length ? ` <b>${rs.length}</b>` : ''}</button>
            <button type="button" class="fb-agree${on ? ' is-on' : ''}" data-id="${c.id}" aria-pressed="${on}" aria-label="เห็นด้วย ${c.agrees} คน">
              ${ICON_AGREE}<span>เห็นด้วย</span><b>${c.agrees}</b>
            </button>
          </span>
        </footer>
        ${rs.length || openForms.has(c.id) ? `<div class="fb-replies">
          ${rs.map((x) => `<div class="fb-reply" id="c-${Number(x.id)}">
            <p class="fb-reply__msg">${esc(x.message)}</p>
            <div class="fb-reply__foot">
              <p class="fb-reply__meta">${x.name ? esc(x.name) : 'ไม่ระบุชื่อ'} · ${dateTh(x.created_at)}${Date.now() - new Date(x.created_at) < YB.NEW_DAYS * 864e5 ? ' <span class="fb-reply__new">ใหม่</span>' : ''}</p>
              <button type="button" class="fb-agree is-small${agreed.has(x.id) ? ' is-on' : ''}" data-id="${x.id}" aria-pressed="${agreed.has(x.id)}" aria-label="เห็นด้วย ${x.agrees || 0} คน">
                ${ICON_AGREE}<b>${x.agrees || 0}</b>
              </button>
            </div>
          </div>`).join('')}
          ${openForms.has(c.id) ? `<form class="fb-reply-form" data-parent="${c.id}">
            <input name="name" maxlength="80" placeholder="ชื่อ (ไม่ใส่ก็ได้)" value="${esc((drafts[c.id] || {}).name || '')}">
            <textarea name="message" rows="2" maxlength="1500" placeholder="พิมพ์ข้อความตอบกลับ">${esc((drafts[c.id] || {}).message || '')}</textarea>
            <button class="btn-main" type="submit">ส่งคำตอบกลับ</button>
            <p class="entry-msg" role="status"></p>
          </form>` : ''}
        </div>` : ''}
      </article>`;
    }).join('') : '<p class="profiles__loading">ยังไม่มีข้อความ เป็นคนแรกที่เขียนถึงกันได้เลย</p>';
  };

  const load = async () => {
    const r = await fetch(`${YB.url}/rest/v1/yb_comments?select=*&order=created_at.desc&limit=500`, {
      headers: { apikey: YB.key, Authorization: `Bearer ${YB.key}` }, cache: 'no-store'
    }).then((x) => x.ok ? x.json() : null).catch(() => null);
    if (!r) { $('fb-list').innerHTML = '<p class="profiles__loading">เชื่อมต่อไม่ได้ กรุณาลองใหม่อีกครั้ง</p>'; return; }
    all = r.filter((c) => !c.parent_id);
    replies = {};
    r.filter((c) => c.parent_id).reverse().forEach((c) => { (replies[c.parent_id] = replies[c.parent_id] || []).push(c); });
    // เปิดจากลิงก์คำตอบกลับ: ให้ไปที่ความเห็นหลักแทน
    const m = /^#c-(\d+)$/.exec(location.hash);
    const hit = m && r.find((c) => c.id === Number(m[1]));
    if (hit && hit.parent_id) { try { history.replaceState(null, '', '#c-' + hit.parent_id); } catch (e) { /* ไม่เป็นไร */ } }
    render();
    goHash();
  };
  // เปิดจากกล่องอัปเดตล่าสุด (#c-ID): เลื่อนไปที่ข้อความนั้นแล้วไฮไลต์
  const goHash = () => {
    const el = /^#c-\d+$/.test(location.hash) && document.querySelector(location.hash);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('is-focus');
    setTimeout(() => el.classList.remove('is-focus'), 2600);
  };
  window.addEventListener('hashchange', () => { if (filter) { filter = ''; render(); } goHash(); });

  $('fb-stats').addEventListener('click', (e) => {
    const b = e.target.closest('[data-k]');
    if (!b) return;
    filter = b.dataset.k;
    render();
  });

  $('fb-list').addEventListener('click', async (e) => {
    const b = e.target.closest('.fb-agree');
    if (!b || b.disabled) return;
    const id = Number(b.dataset.id);
    const c = all.find((x) => x.id === id) || Object.values(replies).flat().find((x) => x.id === id);
    if (!c) return;
    c.agrees = c.agrees || 0;
    const undo = agreed.has(id);
    b.disabled = true;
    // แสดงผลทันที แล้วค่อยบันทึก
    c.agrees = Math.max(0, c.agrees + (undo ? -1 : 1));
    if (undo) agreed.delete(id); else agreed.add(id);
    saveAgreed();
    render();
    try {
      const r = await YB.call({ action: 'agree', id, undo });
      if (typeof r.agrees === 'number') { c.agrees = r.agrees; render(); }
    } catch (err) {
      c.agrees = Math.max(0, c.agrees + (undo ? 1 : -1));
      if (undo) agreed.add(id); else agreed.delete(id);
      saveAgreed();
      render();
    }
  });

  // แนบรูป: ย่อให้ไม่เกิน 1280 px ก่อนส่ง เก็บได้สูงสุด 3 รูป
  const MAX_PICS = 3;
  let pics = [];
  const shrink = (file) => new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(1, 1280 / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('เปิดรูปนี้ไม่ได้')); };
    img.src = url;
  });
  const renderPics = () => {
    $('fb-thumbs').innerHTML = pics.map((u, i) => `<span class="fb-thumb"><img src="${u}" alt="รูปที่ ${i + 1}"><button type="button" data-del="${i}" aria-label="ลบรูปที่ ${i + 1}">×</button></span>`).join('');
    $('fb-add').hidden = pics.length >= MAX_PICS;
  };
  $('fb-file').addEventListener('change', async (e) => {
    const files = [...e.target.files];
    e.target.value = '';
    const room = MAX_PICS - pics.length;
    if (files.length > room) $('fb-msg').textContent = `แนบได้ไม่เกิน ${MAX_PICS} รูป จะใช้ ${room} รูปแรก`;
    for (const f of files.slice(0, room)) {
      try { pics.push(await shrink(f)); } catch (err) { $('fb-msg').textContent = err.message; }
    }
    renderPics();
  });
  $('fb-thumbs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-del]');
    if (b) { pics.splice(Number(b.dataset.del), 1); renderPics(); }
  });
  // แตะรูปในข้อความ = ดูภาพใหญ่
  $('fb-list').addEventListener('click', (e) => {
    const img = e.target.closest('.fb-item__pics img');
    if (!img) return;
    const box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.innerHTML = `<img src="${img.src}" alt="${esc(img.alt)}"><button type="button" class="lightbox__close" aria-label="ปิด">×</button>`;
    box.addEventListener('click', () => { box.remove(); document.body.classList.remove('no-scroll'); });
    document.body.appendChild(box);
    document.body.classList.add('no-scroll');
  });

  // ตอบกลับความเห็น
  $('fb-list').addEventListener('click', (e) => {
    const b = e.target.closest('[data-reply]');
    if (!b) return;
    const id = Number(b.dataset.reply);
    if (openForms.has(id)) openForms.delete(id); else openForms.add(id);
    render();
    const ta = document.querySelector(`.fb-reply-form[data-parent="${id}"] textarea`);
    if (ta) ta.focus();
  });
  $('fb-list').addEventListener('input', (e) => {
    const f = e.target.closest('.fb-reply-form');
    if (f) drafts[f.dataset.parent] = { name: f.name.value, message: f.message.value };
  });
  $('fb-list').addEventListener('submit', async (e) => {
    const f = e.target.closest('.fb-reply-form');
    if (!f) return;
    e.preventDefault();
    const pid = Number(f.dataset.parent);
    const out = f.querySelector('.entry-msg');
    const message = f.message.value.trim();
    if (message.length < 2) { out.textContent = 'กรุณาพิมพ์ข้อความ'; return; }
    const btn = f.querySelector('button');
    btn.disabled = true;
    out.textContent = 'กำลังส่ง…';
    try {
      const parent = all.find((x) => x.id === pid);
      const r = await YB.call({ action: 'comment', parent_id: pid, kind: parent ? parent.kind : 'comment', name: f.name.value, message });
      (replies[pid] = replies[pid] || []).push(r.comment);
      delete drafts[pid];
      openForms.delete(pid);
      render();
    } catch (err) {
      out.textContent = 'ส่งไม่สำเร็จ: ' + err.message;
      btn.disabled = false;
    }
  });

  const form = $('fb-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('fb-msg');
    const btn = $('fb-send');
    const message = form.message.value.trim();
    if (message.length < 2 && !pics.length) { msg.textContent = 'กรุณาพิมพ์ข้อความ หรือแนบรูป'; return; }
    btn.disabled = true;
    msg.textContent = 'กำลังส่ง…';
    try {
      const r = await YB.call({ action: 'comment', kind: form.kind.value, name: form.name.value, message, photos: pics });
      all.unshift(r.comment);
      form.message.value = '';
      pics = [];
      renderPics();
      msg.textContent = 'ส่งข้อความเรียบร้อยแล้ว ขออนุโมทนาครับ 🙏';
      filter = '';
      render();
    } catch (err) {
      msg.textContent = 'ส่งไม่สำเร็จ: ' + err.message;
    }
    btn.disabled = false;
  });

  load();
})();
