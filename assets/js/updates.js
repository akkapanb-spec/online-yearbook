/*
 * แจ้งเตือนข้อมูลใหม่บนหน้าเว็บ
 * - จุดสีทองบนปุ่มเมนู เมื่อมีประวัติที่กรอก/แก้ไขภายใน NEW_DAYS วัน
 * - กล่อง "อัปเดตล่าสุด" ในเมนู แตะแล้วไปที่การ์ดนั้น
 * (ป้าย "ใหม่" บนการ์ดอยู่ใน assets/js/profiles.js)
 */
(async function () {
  const YB = window.YB;
  if (!YB) return;
  const root = document.documentElement.dataset.root || '';
  const since = new Date(Date.now() - YB.NEW_DAYS * 864e5).toISOString();
  const rows = await YB.load(`select=code,section,data,updated_at&updated_at=gte.${encodeURIComponent(since)}&order=updated_at.desc&limit=30`);
  if (!rows) return;
  const items = rows.filter((r) => r.data && (r.data.name || r.data.rank)).slice(0, 8);
  if (!items.length) return;

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ago = (t) => {
    const m = Math.max(0, Math.round((Date.now() - new Date(t)) / 60000));
    if (m < 2) return 'เมื่อสักครู่';
    if (m < 60) return `${m} นาทีที่แล้ว`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} ชม.ที่แล้ว`;
    return `${Math.round(h / 24)} วันที่แล้ว`;
  };
  const label = (r) => /^T-/.test(r.code) ? (r.data.badge || r.data.role || '') : r.code.replace(/^([A-Z])(\d)/, '$1 $2');

  // จุดบนปุ่มเมนู
  document.querySelectorAll('[data-menu-open]').forEach((b) => {
    b.classList.add('has-new');
    b.setAttribute('aria-label', `เปิดเมนู (มีประวัติใหม่ ${items.length} รายการ)`);
  });

  // กล่องอัปเดตล่าสุดในเมนู
  const inner = document.querySelector('#site-menu .menu__inner');
  const foot = inner && inner.querySelector('.menu__foot');
  if (!inner) return;
  const box = document.createElement('section');
  box.className = 'updates';
  box.innerHTML = `
    <p class="updates__title"><span class="updates__dot" aria-hidden="true"></span>อัปเดตล่าสุด</p>
    <ul class="updates__list">${items.map((r) => {
      const sec = YB.sections[r.section] || {};
      const tag = label(r);
      return `<li><a href="${root}${sec.page}#${esc(r.code.toLowerCase())}">
        ${tag ? `<span class="updates__code">${esc(tag)}</span>` : ''}
        <span class="updates__name">${esc(r.data.rank || r.data.name)}</span>
        <span class="updates__meta">${esc(sec.title || '')} · ${ago(r.updated_at)}</span>
      </a></li>`;
    }).join('')}</ul>`;
  inner.insertBefore(box, foot);
  // แตะรายการในหน้าเดียวกัน: ปิดเมนูแล้วไปที่การ์ด
  box.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      const close = document.querySelector('#site-menu .menu__close');
      if (close) close.click();
    }
  });
})();
