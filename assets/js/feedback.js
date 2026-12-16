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
  let all = [];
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
      return `<article class="fb-item is-${esc(c.kind)}" id="c-${Number(c.id)}">
        <header class="fb-item__head">
          <span class="fb-item__kind">${k.icon} ${k.label}${fresh ? ' <span class="profile__new">ใหม่</span>' : ''}</span>
          <span class="fb-item__date">${dateTh(c.created_at)}</span>
        </header>
        <p class="fb-item__msg">${esc(c.message)}</p>
        <footer class="fb-item__foot">
          <span class="fb-item__name">${c.name ? '— ' + esc(c.name) : '— ไม่ระบุชื่อ'}</span>
          <button type="button" class="fb-agree${on ? ' is-on' : ''}" data-id="${c.id}" aria-pressed="${on}" aria-label="เห็นด้วย ${c.agrees} คน">
            ${ICON_AGREE}<span>เห็นด้วย</span><b>${c.agrees}</b>
          </button>
        </footer>
      </article>`;
    }).join('') : '<p class="profiles__loading">ยังไม่มีข้อความ เป็นคนแรกที่เขียนถึงกันได้เลย</p>';
  };

  const load = async () => {
    const r = await fetch(`${YB.url}/rest/v1/yb_comments?select=*&order=created_at.desc&limit=500`, {
      headers: { apikey: YB.key, Authorization: `Bearer ${YB.key}` }, cache: 'no-store'
    }).then((x) => x.ok ? x.json() : null).catch(() => null);
    if (!r) { $('fb-list').innerHTML = '<p class="profiles__loading">เชื่อมต่อไม่ได้ กรุณาลองใหม่อีกครั้ง</p>'; return; }
    all = r;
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
    const c = all.find((x) => x.id === id);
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

  const form = $('fb-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const msg = $('fb-msg');
    const btn = $('fb-send');
    const message = form.message.value.trim();
    if (message.length < 2) { msg.textContent = 'กรุณาพิมพ์ข้อความ'; return; }
    btn.disabled = true;
    msg.textContent = 'กำลังส่ง…';
    try {
      const r = await YB.call({ action: 'comment', kind: form.kind.value, name: form.name.value, message });
      all.unshift(r.comment);
      form.message.value = '';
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
