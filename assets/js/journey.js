/*
 * หัวข้อ 04 รอยทางแห่งศรัทธา: ไทม์ไลน์รายวัน แตะวันที่เพื่อดูรายละเอียด
 * เนื้อหาแต่ละวันใส่ใน DAYS (title = หัวเรื่อง/สถานที่, text = รายละเอียด, photos = รายการไฟล์รูป)
 * ลิงก์ของแต่ละวันคือ #day-1 … #day-18
 */
(function () {
  const DAYS = [
    { date: '30 พ.ย. 2569' },
    { date: '1 ธ.ค. 2569' },
    { date: '2 ธ.ค. 2569' },
    { date: '3 ธ.ค. 2569' },
    { date: '4 ธ.ค. 2569' },
    { date: '5 ธ.ค. 2569' },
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
          <span class="tl__go" aria-hidden="true">›</span>
        </a>
      </li>`).join('')}
    </ol>`;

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
        ${d.text ? `<div class="tl-detail__text">${esc(d.text).replace(/\n/g, '<br>')}</div>` : `
          <div class="placeholder"><strong>กำลังจัดทำเนื้อหา</strong>รายละเอียดของวันนี้จะเพิ่มเข้ามาเร็ว ๆ นี้</div>`}
        ${(d.photos || []).length ? `<div class="tl-detail__pics">${d.photos.map((u) => `<img src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>` : ''}
      </article>
      <nav class="tl-pager">${prev}${next}</nav>`;
  };

  const show = () => {
    const m = /^#day-(\d+)$/.exec(location.hash);
    const i = m ? Number(m[1]) - 1 : -1;
    if (i >= 0 && i < DAYS.length) {
      root.innerHTML = detail(i);
      window.scrollTo(0, 0);
    } else {
      root.innerHTML = list();
    }
  };
  window.addEventListener('hashchange', show);
  show();
})();
