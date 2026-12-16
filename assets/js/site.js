/* หนังสือรุ่น พระนวกะโพธิและแม่ชีพรหมโพธิ รุ่นที่ 8 ปี 2569
 * เมนูหลักของทั้งเว็บไซต์อยู่ที่นี่ที่เดียว แก้ชื่อหรือเพิ่มหัวข้อได้ในรายการ MENU ด้านล่าง
 */
const MENU = [
  { th: 'รายชื่อพระเถรานุเถระ ประจำหลักสูตร', href: 'sections/elders.html' },
  { th: 'รายชื่อพระนวกะโพธิ', href: 'sections/nawaka-bodhi.html' },
  { th: 'รายชื่อแม่ชีพรหมโพธิ', href: 'sections/phrom-bodhi.html' },
  { th: 'บันทึกวันวาน', en: 'Our Memories', href: 'sections/memories.html' },
  { th: 'รอยทางแห่งศรัทธา', en: 'Journey of Faith', href: 'sections/journey-of-faith.html' },
  { th: 'การถวายปัจจัยมหากุศล', href: 'sections/offerings.html' },
  { th: 'สะพานบุญบำรุงสังฆาราม', href: 'sections/merit-bridge.html' },
  { th: 'ความคิดเห็น / ข้อเสนอแนะ / คำชื่นชม', href: 'sections/feedback.html' },
];

(function () {
  const root = document.documentElement.dataset.root || '';
  const here = location.pathname.split('/').pop();

  /* ---------- เมนู ---------- */
  const nav = document.createElement('div');
  nav.className = 'menu';
  nav.id = 'site-menu';
  nav.setAttribute('role', 'dialog');
  nav.setAttribute('aria-modal', 'true');
  nav.setAttribute('aria-label', 'เมนูหนังสือรุ่น');
  nav.hidden = true;
  nav.innerHTML = `
    <div class="menu__inner">
      <div class="menu__top">
        <a class="menu__home" href="${root}index.html">หน้าปก</a>
        <button class="icon-btn menu__close" type="button" aria-label="ปิดเมนู">
          <span class="icon-close" aria-hidden="true"></span>
        </button>
      </div>
      <p class="menu__eyebrow">สารบัญแห่งความทรงจำ</p>
      <ol class="menu__list">
        ${MENU.map((m, i) => `
          <li>
            <a href="${root}${m.href}"${m.href.endsWith(here) && here ? ' aria-current="page"' : ''}>
              <span class="menu__num">${String(i + 1).padStart(2, '0')}</span>
              <span class="menu__text">
                <span class="menu__th">${m.th}</span>
                ${m.en ? `<span class="menu__en">${m.en}</span>` : ''}
              </span>
            </a>
          </li>`).join('')}
      </ol>
      <p class="menu__foot">พระนวกะโพธิและแม่ชีพรหมโพธิ · รุ่นที่ 8 · ปี 2569</p>
    </div>`;
  document.body.appendChild(nav);

  const openBtn = document.querySelector('[data-menu-open]');
  const closeBtn = nav.querySelector('.menu__close');

  function open() {
    nav.hidden = false;
    requestAnimationFrame(() => nav.classList.add('is-open'));
    document.body.classList.add('no-scroll');
    openBtn && openBtn.setAttribute('aria-expanded', 'true');
    closeBtn.focus();
  }
  function close() {
    nav.classList.remove('is-open');
    document.body.classList.remove('no-scroll');
    openBtn && openBtn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { nav.hidden = true; }, 300);
    openBtn && openBtn.focus();
  }
  openBtn && openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !nav.hidden) close();
  });

  /* ---------- ย่อข้อความให้อยู่บรรทัดเดียว ----------
   * ใช้กับข้อความที่มี data-fit-line: ลดขนาดตัวอักษรลงจนพอดีหนึ่งบรรทัด
   * แต่ไม่เล็กกว่า data-min (px) เพื่อให้ยังอ่านได้
   * ถ้าจอแคบจนย่อไม่พอ จะตัดขึ้นบรรทัดใหม่อย่างสมดุล ที่ขนาด data-wrap-size (ถ้ากำหนด)
   */
  const fits = document.querySelectorAll('[data-fit-line]');
  if (fits.length) {
    const fitOne = (el) => {
      const min = parseFloat(el.dataset.min || '12');
      el.classList.remove('is-wrapped');
      el.style.fontSize = '';
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth + 1 && size > min) {
        size -= 0.5;
        el.style.fontSize = size + 'px';
      }
      if (el.scrollWidth > el.clientWidth + 1) {
        el.classList.add('is-wrapped');
        if (el.dataset.wrapSize) el.style.fontSize = el.dataset.wrapSize + 'px';
      }
    };
    const fitAll = () => fits.forEach(fitOne);
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitAll);
    let t;
    window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(fitAll, 120); });
  }
})();
