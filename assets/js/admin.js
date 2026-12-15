/*
 * หน้าผู้ดูแล: ดูรายชื่อทั้งหมด สถานะการกรอก และลิงก์กรอกประวัติของแต่ละคน
 * รหัสผู้ดูแลจำไว้ในเครื่องนี้ (localStorage) ไม่ต้องพิมพ์ใหม่ทุกครั้ง
 */
(function () {
  const YB = window.YB;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const STORE = 'yb-admin-key';
  let key = localStorage.getItem(STORE) || '';
  const show = (c) => c.replace(/^([A-Z])(\d)/, '$1 $2');
  const link = (p, k) => `${YB.entryBase}?c=${encodeURIComponent(p.code)}&k=${encodeURIComponent(k)}`;

  const render = (people) => {
    $('lists').innerHTML = Object.keys(YB.sections).map((s) => {
      const rows = people.filter((p) => p.section === s);
      const done = rows.filter((p) => p.data && (p.data.name || p.data.rank) && p.data.photo).length;
      return `<section class="admin-sec">
        <h2>${esc(YB.sections[s].title)} <small>กรอกแล้ว ${done} / ${rows.length}</small></h2>
        <ul class="admin-list">${rows.map((p) => {
          const d = p.data || {};
          const ok = (d.name || d.rank) && d.photo;
          const url = link(p, p.edit_key);
          const msg = `ขอเชิญกรอกประวัติสำหรับหนังสือรุ่น (${show(p.code)})\n${url}`;
          return `<li>
            <span class="admin-list__code">${esc(show(p.code))}</span>
            <span class="admin-list__name">${ok ? '✓ ' : ''}${esc(d.rank || d.name || '—')}</span>
            <span class="admin-list__btns">
              <button type="button" class="btn-text" data-copy="${esc(url)}">คัดลอกลิงก์</button>
              <a class="btn-text" href="https://line.me/R/msg/text/?${encodeURIComponent(msg)}" target="_blank" rel="noopener">ส่งไลน์</a>
              <a class="btn-text" href="?edit=${esc(p.code)}" data-edit="${esc(p.code)}">แก้ไข</a>
            </span>
          </li>`;
        }).join('')}</ul>
        <button type="button" class="btn-line" data-add="${s}">+ เพิ่มรายชื่อ${esc(YB.sections[s].title)}</button>
      </section>`;
    }).join('');
  };

  const load = async () => {
    const r = await YB.call({ action: 'list', key });
    render(r.people);
    $('login').hidden = true;
    $('admin').hidden = false;
  };

  $('lists').addEventListener('click', async (e) => {
    const c = e.target.closest('[data-copy]');
    if (c) {
      try { await navigator.clipboard.writeText(c.dataset.copy); c.textContent = 'คัดลอกแล้ว'; }
      catch (err) { prompt('คัดลอกลิงก์นี้', c.dataset.copy); }
      return;
    }
    const ed = e.target.closest('[data-edit]');
    if (ed) {
      e.preventDefault();
      location.href = `./?c=${encodeURIComponent(ed.dataset.edit)}&k=${encodeURIComponent(key)}`;
      return;
    }
    const a = e.target.closest('[data-add]');
    if (a) {
      a.disabled = true;
      try {
        const r = await YB.call({ action: 'add', key, section: a.dataset.add });
        $('admin-msg').textContent = `เพิ่มรหัส ${show(r.code)} แล้ว`;
        await load();
      } catch (err) { $('admin-msg').textContent = err.message; a.disabled = false; }
    }
  });

  const login = $('login');
  login.addEventListener('submit', async (e) => {
    e.preventDefault();
    key = login.key.value.trim();
    $('login-msg').textContent = 'กำลังตรวจสอบ…';
    try { await load(); localStorage.setItem(STORE, key); }
    catch (err) { $('login-msg').textContent = err.message; }
  });

  if (key) load().catch(() => { login.hidden = false; }); else login.hidden = false;
})();
