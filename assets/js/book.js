/*
 * หน้าแรกแบบหนังสือ: ปัดซ้าย/ขวาเพื่อเปลี่ยนหน้า
 * หน้า 1 = หน้าปก, หน้า 2–7 = คำอนุโมทนาพจน์และคำนำ
 */
(function () {
  const book = document.getElementById('book');
  if (!book) return;
  const pages = [...book.children];
  const dotsBox = document.querySelector('.book__dots');
  const prev = document.querySelector('.book__arrow.is-prev');
  const next = document.querySelector('.book__arrow.is-next');

  dotsBox.innerHTML = pages.map((_, i) =>
    `<button type="button" class="book__dot" role="tab" aria-label="หน้า ${i + 1}" data-page="${i}"></button>`).join('');
  const dots = [...dotsBox.children];

  let cur = -1;
  const current = () => Math.round(book.scrollLeft / book.clientWidth);
  const go = (i) => {
    i = Math.max(0, Math.min(pages.length - 1, i));
    pages[i].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
  };
  const update = () => {
    const i = Math.max(0, Math.min(pages.length - 1, current()));
    if (i === cur) return;
    cur = i;
    dots.forEach((d, n) => d.setAttribute('aria-selected', n === i ? 'true' : 'false'));
    prev.disabled = i === 0;
    next.disabled = i === pages.length - 1;
    document.body.classList.toggle('on-leaf', i > 0);
  };

  book.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', () => { cur = -1; update(); });
  dotsBox.addEventListener('click', (e) => {
    const d = e.target.closest('[data-page]');
    if (d) go(Number(d.dataset.page));
  });
  prev.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(current() + 1));
  document.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('no-scroll')) return;
    if (e.key === 'ArrowRight') go(current() + 1);
    if (e.key === 'ArrowLeft') go(current() - 1);
  });
  update();
})();
