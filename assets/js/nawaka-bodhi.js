/*
 * ข้อมูลประวัติพระนวกโพธิ
 * เพิ่มท่านใหม่: คัดลอกวงเล็บปีกกา { ... } หนึ่งชุด แล้วแก้ข้อมูล
 * ภาพ: ใส่ไฟล์ไว้ที่ images/nawaka/ แล้วใส่ชื่อไฟล์ เช่น photo: 'nawaka/01-robe.jpg'
 * ช่องไหนยังไม่มีข้อมูล ปล่อยว่าง '' ได้ ระบบจะแสดงเป็นช่องรอกรอก
 */
window.NAWAKA = [
  {
    name: 'พระ …', dhammaName: '',
    photo: '', photoBefore: '',
    formerName: '', nickname: '', birthday: '', hometown: '',
    occupation: '', inspiration: '',
    phone: '', line: '',
    quote: ''
  },
  {
    name: 'พระ …', dhammaName: '',
    photo: '', photoBefore: '',
    formerName: '', nickname: '', birthday: '', hometown: '',
    occupation: '', inspiration: '',
    phone: '', line: '',
    quote: ''
  },
  {
    name: 'พระ …', dhammaName: '',
    photo: '', photoBefore: '',
    formerName: '', nickname: '', birthday: '', hometown: '',
    occupation: '', inspiration: '',
    phone: '', line: '',
    quote: ''
  }
];

(function () {
  const list = document.getElementById('profiles');
  if (!list) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const val = (v) => v ? esc(v) : '<span class="profile__empty">…</span>';
  const pic = (src, label, cls, text) => src
    ? `<img class="profile__pic ${cls}" src="../images/${esc(src)}" alt="${label}" loading="lazy">`
    : `<div class="profile__pic ${cls} is-empty"><span class="profile__icon" aria-hidden="true"></span><span class="profile__pictext">${text}</span></div>`;
  const row = (label, v) => `<div class="profile__row"><dt>${label}</dt><dd>${val(v)}</dd></div>`;

  list.innerHTML = window.NAWAKA.map((m) => `
    <article class="profile">
      <div class="profile__top">
        <div class="profile__pics">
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
            ${row('อาชีพก่อนอุปสมบท', m.occupation)}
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
    </article>`).join('');
})();
