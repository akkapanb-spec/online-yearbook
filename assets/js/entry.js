/*
 * หน้ากรอกประวัติ: เปิดด้วยลิงก์ส่วนตัว entry/?c=M5&k=รหัสแก้ไข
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
      { f: 'birthday', label: 'วันคล้ายวันเกิด', hint: 'เช่น 5 มีนาคม' },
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
      { f: 'birthday', label: 'วันเกิด', hint: 'เช่น 5 มีนาคม 2530' },
      { f: 'hometown', label: 'ภูมิลำเนา' },
      { f: 'occupation', label: 'อาชีพก่อนอุปสมบท' },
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
  let key = (params.get('k') || '').trim();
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
    $('who-code').textContent = code.replace(/^([A-Z])(\d)/, '$1 $2');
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
          : `<input name="${x.f}" type="${x.type || 'text'}" value="${esc(data[x.f])}" placeholder="${esc(x.hint || '')}">`}
      </label>`).join('');
    $('login').hidden = true;
    $('entry').hidden = false;
    const v = $('view');
    v.href = '../' + YB.sections[section].page + '#' + code.toLowerCase();
  };

  $('fields').addEventListener('change', async (e) => {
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
    if (!section) throw new Error('ไม่พบรหัสนี้ กรุณาตรวจสอบรหัสประจำตัว');
    await YB.call({ action: 'check', code, key }).catch(() => { throw new Error('รหัสแก้ไขไม่ถูกต้อง กรุณาตรวจสอบกับผู้ดูแล'); });
    const rows = await YB.load(`select=code,data&code=eq.${encodeURIComponent(code)}`);
    if (!rows) throw new Error('เชื่อมต่อไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่');
    if (!rows.length) throw new Error('ไม่พบรหัสนี้ กรุณาตรวจสอบรหัสประจำตัว');
    showForm(rows[0].data || {});
  };

  const login = $('login');
  login.addEventListener('submit', async (e) => {
    e.preventDefault();
    code = login.code.value.replace(/\s+/g, '').toUpperCase();
    key = login.key.value.trim();
    $('login-msg').textContent = 'กำลังตรวจสอบ…';
    try {
      await open();
      history.replaceState(null, '', `?c=${encodeURIComponent(code)}&k=${encodeURIComponent(key)}`);
    } catch (err) { $('login-msg').textContent = err.message; }
  });

  $('entry').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('save');
    const msg = $('entry-msg');
    const data = {};
    $('entry').querySelectorAll('#fields [name]').forEach((el) => { data[el.name] = el.value; });
    btn.disabled = true;
    msg.textContent = 'กำลังบันทึก…';
    $('view').hidden = true;
    try {
      await YB.call({ action: 'save', code, key, data, photos });
      Object.keys(photos).forEach((k) => delete photos[k]);
      msg.textContent = 'บันทึกเรียบร้อยแล้ว ขออนุโมทนาครับ 🙏';
      $('view').hidden = false;
    } catch (err) {
      msg.textContent = 'บันทึกไม่สำเร็จ: ' + err.message;
    }
    btn.disabled = false;
  });

  if (code && key) {
    open().catch((err) => {
      login.hidden = false;
      login.code.value = code;
      login.key.value = key;
      $('login-msg').textContent = err.message;
    });
  } else {
    login.hidden = false;
  }
})();
