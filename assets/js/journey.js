/*
 * หัวข้อ 04 รอยทางแห่งศรัทธา: ไทม์ไลน์รายวัน แตะวันที่เพื่อดูรายละเอียด
 * เนื้อหาแต่ละวันใส่ใน DAYS (title = หัวเรื่อง/สถานที่, text = รายละเอียด, photos = รายการไฟล์รูป)
 * events = กิจกรรมในวันนั้น แสดงเป็นไทม์ไลน์แบบแผนที่ (เวลา ชื่อกิจกรรม สถานที่) แตะเพื่อดูรายละเอียด
 *   { time, title, place, map (คำค้นใน Google Maps), text, photos }
 * ลิงก์ของแต่ละวันคือ #day-1 … #day-18 และกิจกรรมคือ #day-2-1
 */
(function () {
  const DAYS = [
    { date: '30 พ.ย. 2569' },
    {
      date: '1 ธ.ค. 2569',
      events: [
        { time: '08.00 น.', title: 'อุปสมบท สามเณรชุดที่ 2-7', place: 'ณ อุโบสถ วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '13.00 น.', title: 'อุปสมบท สามเณรชุดที่ 8-14', place: 'ณ อุโบสถ วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' }
      ]
    },
    {
      date: '2 ธ.ค. 2569',
      events: [
        { time: '08.00 น.', title: 'ออกรับบิณฑบาต', place: 'เส้นทางวัดไทยพุทธคยา-ข้ามแม่น้ำเนรัญชราวาส-สถูปกุฏินางสุชาดา', map: 'Sujata Stupa, Bakraur, Bodh Gaya' },
        { time: '11.00 น.', title: 'ฉันภัตตาหารเพล', place: 'ณ สถูปกุฏินางสุชาดา', map: 'Sujata Stupa, Bakraur, Bodh Gaya' },
        { time: '14.30 น.', title: 'แจกทานเด็ก', place: 'วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '16.00 น.', title: 'ถวายผ้าห่มสักการะ แด่พระพุทธเมตตา', place: 'ณ เจดีย์พุทธคยา', map: 'Mahabodhi Temple, Bodh Gaya' }
      ]
    },
    {
      date: '3 ธ.ค. 2569',
      events: [
        { time: '09.00 น.', title: 'ศึกษาพระกรรมฐาน', place: 'โดยพระครูสังฆรักษ์ กมลชัย พระวิปัสสนาจารย์ ณ ห้องวิปัสสนา ชั้น 2 วัดไทยพุทธคยา', map: 'Wat Thai Buddhagaya, Bodh Gaya' },
        { time: '13.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ ต้นอัชชปาลนิโครธ สถานที่นางสุชาดาถวายข้าวมธุปายาส', map: 'Sujata Temple, Bodh Gaya' },
        { time: '16.00 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ณ เขาดงคสิริ สถานที่บำเพ็ญทุกรกิริยา', map: 'Dungeshwari Cave Temples, Gaya' }
      ]
    },
    { date: '4 ธ.ค. 2569' },
    {
      date: '5 ธ.ค. 2569',
      events: [
        { time: '06.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์', place: 'ยังปาวาลเจดีย์ เมืองเวสาลี รัฐพิหาร', map: 'Relic Stupa, Vaishali, Bihar' },
        { time: '13.30 น.', title: 'สักการะ-เจริญพระพุทธมนต์-ทำประทักษิณ', place: 'วัดป่ามหาวัน', map: 'Kolhua, Vaishali, Bihar' },
        { time: '18.30 น.', title: 'วัดไทยกุสินาราเฉลิมราชย์', place: '', map: 'Wat Thai Kusinara Chalermraj, Kushinagar' }
      ]
    },
    { date: '6 ธ.ค. 2569' },
    { date: '7 ธ.ค. 2569' },
    { date: '8 ธ.ค. 2569' },
    { date: '9 ธ.ค. 2569' },
    { date: '10 ธ.ค. 2569' },
    { date: '11 ธ.ค. 2569' },
    { date: '12 ธ.ค. 2569' },
    { date: '13 ธ.ค. 2569' },
    { date: '14 ธ.ค. 2569' },
    { date: '15 ธ.ค. 2569' },
    { date: '16 ธ.ค. 2569' },
    { date: '17 ธ.ค. 2569' }
  ];

  const root = document.getElementById('journey');
  if (!root) return;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const list = () => `
    <ol class="tl">
      ${DAYS.map((d, i) => `<li class="tl__item">
        <a class="tl__btn" href="#day-${i + 1}">
          <span class="tl__day">วันที่ ${i + 1}</span>
          <span class="tl__date">${esc(d.date)}</span>
          ${d.title ? `<span class="tl__title">${esc(d.title)}</span>` : ''}
          ${(d.events || []).length ? `<span class="tl__title">${d.events.length} กิจกรรม</span>` : ''}
          <span class="tl__go" aria-hidden="true">›</span>
        </a>
      </li>`).join('')}
    </ol>`;

  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>';
  const mapUrl = (q) => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);

  // กิจกรรมในวัน: ไทม์ไลน์แบบแผนที่ แต่ละรายการเป็นปุ่ม
  const events = (d, i) => `
    <ol class="mm">
      ${d.events.map((e, j) => `<li class="mm__item">
        <a class="mm__btn" href="#day-${i + 1}-${j + 1}">
          <span class="mm__pin">${PIN}<b>${j + 1}</b></span>
          <span class="mm__body">
            ${e.time ? `<span class="mm__time">${esc(e.time)}</span>` : ''}
            <span class="mm__title">${esc(e.title)}</span>
            ${e.place ? `<span class="mm__place">${esc(e.place)}</span>` : ''}
          </span>
          <span class="tl__go" aria-hidden="true">›</span>
        </a>
      </li>`).join('')}
    </ol>`;

  const eventDetail = (i, j) => {
    const d = DAYS[i];
    const e = d.events[j];
    const prev = j > 0 ? `<a class="pager__btn" href="#day-${i + 1}-${j}">‹ ก่อนหน้า</a>` : '<span></span>';
    const next = j < d.events.length - 1 ? `<a class="pager__btn" href="#day-${i + 1}-${j + 2}">ถัดไป ›</a>` : '<span></span>';
    return `
      <a class="tl-back" href="#day-${i + 1}">← กลับไปที่ ${esc(d.date)}</a>
      <article class="tl-detail">
        <p class="tl-detail__day">${esc(d.date)}${e.time ? ' · ' + esc(e.time) : ''}</p>
        <h2 class="tl-detail__event">${esc(e.title)}</h2>
        ${e.place ? `<p class="mm__place is-big">${PIN}${esc(e.place)}</p>` : ''}
        ${e.map ? `<a class="mm__map" href="${mapUrl(e.map)}" target="_blank" rel="noopener">${PIN} เปิดแผนที่</a>` : ''}
        ${e.text ? `<div class="tl-detail__text">${esc(e.text).replace(/\n/g, '<br>')}</div>` : `
          <div class="placeholder"><strong>กำลังจัดทำเนื้อหา</strong>รายละเอียดและภาพของกิจกรรมนี้จะเพิ่มเข้ามาเร็ว ๆ นี้</div>`}
        ${(e.photos || []).length ? `<div class="tl-detail__pics">${e.photos.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      </article>
      <nav class="tl-pager">${prev}${next}</nav>`;
  };

  const detail = (i) => {
    const d = DAYS[i];
    const prev = i > 0 ? `<a class="pager__btn" href="#day-${i}">‹ ${esc(DAYS[i - 1].date)}</a>` : '<span></span>';
    const next = i < DAYS.length - 1 ? `<a class="pager__btn" href="#day-${i + 2}">${esc(DAYS[i + 1].date)} ›</a>` : '<span></span>';
    return `
      <a class="tl-back" href="#">← กลับไปที่ไทม์ไลน์</a>
      <article class="tl-detail">
        <p class="tl-detail__day">วันที่ ${i + 1} ของการเดินทาง</p>
        <h2 class="tl-detail__date">${esc(d.date)}</h2>
        ${d.title ? `<p class="tl-detail__title">${esc(d.title)}</p>` : ''}
        ${d.text ? `<div class="tl-detail__text">${esc(d.text).replace(/\n/g, '<br>')}</div>` : ''}
        ${(d.events || []).length ? events(d, i) : ''}
        ${!d.text && !(d.events || []).length ? `
          <div class="placeholder"><strong>กำลังจัดทำเนื้อหา</strong>รายละเอียดของวันนี้จะเพิ่มเข้ามาเร็ว ๆ นี้</div>` : ''}
        ${(d.photos || []).length ? `<div class="tl-detail__pics">${d.photos.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      </article>
      <nav class="tl-pager">${prev}${next}</nav>`;
  };

  const show = () => {
    const m = /^#day-(\d+)(?:-(\d+))?$/.exec(location.hash);
    const i = m ? Number(m[1]) - 1 : -1;
    const j = m && m[2] ? Number(m[2]) - 1 : -1;
    if (i >= 0 && i < DAYS.length && j >= 0 && j < (DAYS[i].events || []).length) {
      root.innerHTML = eventDetail(i, j);
      window.scrollTo(0, 0);
    } else if (i >= 0 && i < DAYS.length) {
      root.innerHTML = detail(i);
      window.scrollTo(0, 0);
    } else {
      root.innerHTML = list();
    }
  };
  window.addEventListener('hashchange', show);
  show();
})();
