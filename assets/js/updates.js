/*
 * แจ้งเตือนข้อมูลใหม่บนหน้าเว็บ
 * - จุดสีทองบนปุ่มเมนู เมื่อมีประวัติที่กรอก/แก้ไข หรือความคิดเห็นใหม่ภายใน NEW_DAYS วัน
 * - กล่อง "อัปเดตล่าสุด" ในเมนู แตะแล้วไปที่การ์ด/ข้อความนั้น
 * - ป้าย "ใหม่ N" ที่เมนู 08 เมื่อมีความคิดเห็นใหม่
 * (ป้าย "ใหม่" บนการ์ดอยู่ใน assets/js/profiles.js)
 */
(async function () {
  const YB = window.YB;
  if (!YB) return;
  const root = document.documentElement.dataset.root || '';
  const since = new Date(Date.now() - YB.NEW_DAYS * 864e5).toISOString();
  const [rows, notes] = await Promise.all([
    YB.load(`select=code,section,data,updated_at&updated_at=gte.${encodeURIComponent(since)}&order=updated_at.desc&limit=30`),
    YB.load(`select=id,kind,name,message,photos,parent_id,created_at&created_at=gte.${encodeURIComponent(since)}&order=created_at.desc&limit=30`, 6000, 'yb_comments')
  ]);
  const people = (rows || []).filter((r) => r.data && (r.data.name || r.data.rank)).map((r) => ({ t: r.updated_at, r }));
  const comments = (notes || []).map((c) => ({ t: c.created_at, c }));
  const items = people.concat(comments).sort((a, b) => new Date(b.t) - new Date(a.t)).slice(0, 8);
  if (!items.length) return;
  const KINDS = { comment: '💬 ความคิดเห็น', suggest: '💡 ข้อเสนอแนะ', praise: '🙏 คำชื่นชม' };
  const cut = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n) + '…' : s; };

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
    b.setAttribute('aria-label', `เปิดเมนู (มีข้อมูลใหม่ ${items.length} รายการ)`);
  });

  // กล่องอัปเดตล่าสุดในเมนู
  const inner = document.querySelector('#site-menu .menu__inner');
  const foot = inner && inner.querySelector('.menu__foot');
  if (!inner) return;
  const box = document.createElement('section');
  box.className = 'updates';
  box.innerHTML = `
    <p class="updates__title"><span class="updates__dot" aria-hidden="true"></span>อัปเดตล่าสุด</p>
    <ul class="updates__list">${items.map(({ r, c }) => {
      if (c) {
        return `<li><a href="${root}sections/feedback.html#c-${Number(c.id)}">
          <span class="updates__code is-note">${esc((KINDS[c.kind] || KINDS.comment).split(' ')[0])} 08</span>
          <span class="updates__name">${c.message ? `“${esc(cut(c.message, 60))}”` : '📷 รูปภาพ'}</span>
          <span class="updates__meta">${c.parent_id ? 'ตอบกลับ' : esc((KINDS[c.kind] || KINDS.comment).split(' ')[1])} · ${esc(c.name || 'ไม่ระบุชื่อ')} · ${ago(c.created_at)}</span>
        </a></li>`;
      }
      const sec = YB.sections[r.section] || {};
      const tag = label(r);
      return `<li><a href="${root}${sec.page}#${esc(r.code.toLowerCase())}">
        ${tag ? `<span class="updates__code">${esc(tag)}</span>` : ''}
        <span class="updates__name">${esc(r.data.rank || r.data.name)}</span>
        <span class="updates__meta">${esc(sec.title || '')} · ${ago(r.updated_at)}</span>
      </a></li>`;
    }).join('')}</ul>`;
  inner.insertBefore(box, foot);
  // ป้าย "ใหม่" ที่เมนู 08
  if (comments.length) {
    const link = inner.querySelector('a[href$="sections/feedback.html"]');
    if (link) link.insertAdjacentHTML('beforeend', `<span class="menu__new">ใหม่ ${comments.length}</span>`);
  }
  // แตะรายการในหน้าเดียวกัน: ปิดเมนูแล้วไปที่การ์ด
  box.addEventListener('click', (e) => {
    if (e.target.closest('a')) {
      const close = document.querySelector('#site-menu .menu__close');
      if (close) close.click();
    }
  });
})();
