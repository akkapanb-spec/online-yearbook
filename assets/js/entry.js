/*
 * หน้ากรอกประวัติ: ทุกท่านกรอกเองได้ ไม่ต้องใช้รหัส
 * entry/ = เลือกหัวข้อและรายชื่อ, entry/?s=nawaka = เปิดหัวข้อนั้น, entry/?c=M5 = เปิดแบบฟอร์มของ M 5 เลย
 * ข้อความและรูปถูกส่งไปเก็บที่ Supabase ผ่านฟังก์ชัน yearbook-save
 */
(function () {
  const YB = window.YB;
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const FORMS = {
    elders: [
      { photo: 'photo', label: 'ภาพถ่ายพระเถระคู่กับเครื่องยศสมณศักดิ์' },
      { photo: 'photoGroup', label: 'ภาพหมู่พระเถระกับคณะสงฆ์' },
      { f: 'rank', label: 'สมณศักดิ์ / ราชทินนาม (ถ้ามี)' },
      { f: 'name', label: 'ชื่อและฉายาทางธรรม' },
      { f: 'birthday', label: 'วันคล้ายวันเกิด', type: 'date' },
      { f: 'temple', label: 'วัดที่สังกัด' },
      { f: 'position', label: 'ตำแหน่งทางคณะสงฆ์ (ถ้ามี)' },
      { f: 'role', label: 'บทบาทหน้าที่ในหลักสูตร', long: true }
    ],
    nawaka: [
      { photo: 'photo', label: 'ภาพขณะครองสมณเพศ' },
      { photo: 'photoBefore', label: 'ภาพก่อนอุปสมบท' },
      { f: 'name', label: 'ชื่อ (พระ …)', hint: 'เช่น พระสมชาย' },
      { f: 'dhammaName', label: 'ฉายาทางธรรม' },
      { f: 'formerName', label: 'ชื่อ–นามสกุลเดิม' },
      { f: 'nickname', label: 'ชื่อเล่น' },
      { f: 'birthday', label: 'วันเกิด', type: 'date' },
      { f: 'hometown', label: 'ภูมิลำเนา' },
      { f: 'occupation', label: 'อาชีพก่อนอุปสมบท' },
      { f: 'workplace', label: 'สถานที่ทำงาน', hint: 'เช่น โรงพยาบาลเชียงใหม่ จ.เชียงใหม่' },
      { f: 'inspiration', label: 'แรงบันดาลใจในการบวช', long: true },
      { f: 'phone', label: 'โทร. (ตามความสมัครใจ)', type: 'tel' },
      { f: 'line', label: 'ไอดีไลน์ (ตามความสมัครใจ)' },
      { f: 'quote', label: '“สิ่งที่มีค่าที่สุดที่ได้รับจากการเดินทางครั้งนี้…”', long: true }
    ]
  };
  FORMS.phrom = FORMS.nawaka.map((x) => {
    if (x.photo === 'photo') return { ...x, label: 'ภาพขณะบวชเป็นแม่ชี' };
    if (x.photo === 'photoBefore') return { ...x, label: 'ภาพก่อนบวช' };
    if (x.f === 'name') return { ...x, label: 'ชื่อ (แม่ชี …)', hint: 'เช่น แม่ชีสมศรี' };
    if (x.f === 'occupation') return { ...x, label: 'อาชีพก่อนบวช' };
    return x;
  });

  const params = new URLSearchParams(location.search);
  let code = (params.get('c') || '').replace(/\s+/g, '').toUpperCase();
  let section = '';
  const photos = {}; // รูปใหม่ที่เลือก (data URL) หรือ null = ลบ

  // ย่อรูปให้ไม่เกิน 1600 px เพื่อให้อัปโหลดเร็ว
  const shrink = (file) => new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1600;
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s);
      c.height = Math.round(img.height * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่น (JPG หรือ PNG)')); };
    img.src = url;
  });

  const showForm = (data) => {
    const spec = FORMS[section];
    $('who-code').textContent = /^T-/.test(code) ? (data.badge || data.role || code) : code.replace(/^([A-Z])(\d)/, '$1 $2');
    $('who-section').textContent = YB.sections[section].title;
    $('fields').innerHTML = spec.map((x) => x.photo ? `
      <div class="field field--photo" data-photo="${x.photo}">
        <span>${esc(x.label)}</span>
        <div class="photo-pick">
          <div class="photo-pick__preview">${data[x.photo] ? `<img src="${esc(data[x.photo])}" alt="">` : '<span>ยังไม่มีรูป</span>'}</div>
          <div class="photo-pick__btns">
            <label class="btn-line">เลือกรูป<input type="file" accept="image/*" hidden></label>
            <button type="button" class="btn-text" data-remove ${data[x.photo] ? '' : 'hidden'}>ลบรูป</button>
          </div>
        </div>
      </div>` : `
      <label class="field"><span>${esc(x.label)}</span>
        ${x.long
          ? `<textarea name="${x.f}" rows="3" placeholder="${esc(x.hint || '')}">${esc(data[x.f])}</textarea>`
          : x.type === 'date'
            ? `<input name="${x.f}" type="date"${data[x.f] && !/^\d{4}-\d{2}-\d{2}$/.test(data[x.f]) ? ' data-keep' : ''} min="1900-01-01" max="${new Date().toISOString().slice(0, 10)}" value="${/^\d{4}-\d{2}-\d{2}$/.test(data[x.f] || '') ? esc(data[x.f]) : ''}">
               <small class="field__show">${esc(YB.thaiDate(data[x.f]) || 'แตะช่องด้านบนเพื่อเลือกวันจากปฏิทิน')}</small>`
            : `<input name="${x.f}" type="${x.type || 'text'}" value="${esc(data[x.f])}" placeholder="${esc(x.hint || '')}">`}
      </label>`).join('');
    $('pick').hidden = true;
    $('entry').hidden = false;
    const v = $('view');
    v.href = '../' + YB.sections[section].page + '#' + code.toLowerCase();
  };

  $('fields').addEventListener('change', async (e) => {
    if (e.target.type === 'date') {
      const show = e.target.parentElement.querySelector('.field__show');
      if (show) show.textContent = YB.thaiDate(e.target.value) || 'แตะช่องด้านบนเพื่อเลือกวันจากปฏิทิน';
      return;
    }
    const input = e.target.closest('input[type=file]');
    if (!input || !input.files[0]) return;
    const box = input.closest('[data-photo]');
    try {
      const url = await shrink(input.files[0]);
      photos[box.dataset.photo] = url;
      box.querySelector('.photo-pick__preview').innerHTML = `<img src="${url}" alt="">`;
      box.querySelector('[data-remove]').hidden = false;
    } catch (err) {
      $('entry-msg').textContent = err.message;
    }
    input.value = '';
  });
  $('fields').addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (!b) return;
    const box = b.closest('[data-photo]');
    photos[box.dataset.photo] = null;
    box.querySelector('.photo-pick__preview').innerHTML = '<span>ยังไม่มีรูป</span>';
    b.hidden = true;
  });

  const open = async () => {
    section = YB.sectionOf(code);
    if (!section) throw new Error('ไม่พบรหัสนี้');
    const rows = await YB.load(`select=code,data&code=eq.${encodeURIComponent(code)}`);
    if (!rows) throw new Error('เชื่อมต่อไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
    if (!rows.length) throw new Error('ไม่พบรหัสนี้');
    $('pick').hidden = true;
    showForm(rows[0].data || {});
    window.scrollTo(0, 0);
  };

  // หน้าเลือกรายชื่อ
  const show = (c) => c.replace(/^([A-Z])(\d)/, '$1 $2');
  let all = null;
  const pickSection = (s) => {
    $('tabs').querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.s === s)));
    const rows = all.filter((p) => p.section === s);
    $('people').innerHTML = rows.map((p) => {
      const d = p.data || {};
      const special = /^T-/.test(p.code); // พระอุปัชฌาย์ / พระกรรมวาจาจารย์ / พระอนุสาวนาจารย์
      const who = d.rank || d.name || '';
      const name = special ? (d.badge || d.role || '') + (who ? ' · ' + who : '') : who;
      const done = (d.name || d.rank) && d.photo;
      return `<a class="entry-person${done ? ' is-done' : ''}" href="?c=${encodeURIComponent(p.code)}" data-c="${esc(p.code)}">
        <span class="entry-person__code">${special ? '★' : esc(show(p.code))}</span>
        <span class="entry-person__name">${esc(name || 'ยังไม่ได้กรอก')}</span>
        ${done ? '<span class="entry-person__ok" aria-label="กรอกแล้ว">✓</span>' : ''}
      </a>`;
    }).join('');
  };
  const openPicker = async () => {
    $('pick').hidden = false;
    $('pick-msg').textContent = 'กำลังโหลดรายชื่อ…';
    all = await YB.load('select=code,section,sort,data&order=sort');
    if (!all) { $('pick-msg').textContent = 'เชื่อมต่อไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'; return; }
    $('pick-msg').textContent = '';
    $('tabs').innerHTML = Object.keys(YB.sections).map((s) =>
      `<button type="button" role="tab" data-s="${s}">${esc(YB.sections[s].title)}</button>`).join('');
    const want = params.get('s');
    pickSection(YB.sections[want] ? want : 'nawaka');
  };
  $('tabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]');
    if (b) pickSection(b.dataset.s);
  });
  $('people').addEventListener('click', (e) => {
    const a = e.target.closest('[data-c]');
    if (!a) return;
    e.preventDefault();
    code = a.dataset.c;
    history.pushState(null, '', `?c=${encodeURIComponent(code)}`);
    open().catch((err) => { $('pick-msg').textContent = err.message; });
  });
  window.addEventListener('popstate', () => location.reload());

  $('entry').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('save');
    const msg = $('entry-msg');
    const data = {};
    $('entry').querySelectorAll('#fields [name]').forEach((el) => {
      if (el.hasAttribute('data-keep') && !el.value) return; // เก็บวันเกิดแบบข้อความเดิมไว้ ถ้ายังไม่ได้เลือกจากปฏิทิน
      data[el.name] = el.value;
    });
    btn.disabled = true;
    msg.textContent = 'กำลังบันทึก…';
    $('view').hidden = true;
    try {
      await YB.call({ action: 'save', code, data, photos });
      Object.keys(photos).forEach((k) => delete photos[k]);
      msg.textContent = 'บันทึกเรียบร้อยแล้ว ขออนุโมทนาครับ 🙏';
      $('view').hidden = false;
    } catch (err) {
      msg.textContent = 'บันทึกไม่สำเร็จ: ' + err.message;
    }
    btn.disabled = false;
  });

  if (code) {
    open().catch((err) => { openPicker(); $('pick-msg').textContent = err.message; });
  } else {
    openPicker();
  }
})();
