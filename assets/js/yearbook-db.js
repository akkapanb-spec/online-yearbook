/*
 * การเชื่อมต่อฐานข้อมูลหนังสือรุ่น (Supabase)
 * คีย์นี้เป็นคีย์สาธารณะ (publishable) ใช้อ่านข้อมูลได้อย่างเดียว
 * การบันทึกต้องผ่านฟังก์ชัน yearbook-save พร้อมรหัสแก้ไขของแต่ละคน
 */
window.YB = {
  url: 'https://xatietwazvszxtahekmv.supabase.co',
  key: 'sb_publishable__Q7rL45E7_TRxBZmGyTFhA_DIEfyXOF',
  NEW_DAYS: 3, // ป้าย "ใหม่" แสดงกี่วันหลังกรอก/แก้ไข
  sections: {
    elders: { prefix: 'T', title: 'พระเถรานุเถระ', page: 'sections/elders.html' },
    nawaka: { prefix: 'M', title: 'พระนวกะโพธิ', page: 'sections/nawaka-bodhi.html' },
    phrom: { prefix: 'N', title: 'แม่ชีพรหมโพธิ', page: 'sections/phrom-bodhi.html' }
  },
  sectionOf(code) {
    const p = String(code || '').trim().toUpperCase().charAt(0);
    if (p === 'A') return 'nawaka'; // รหัส A อยู่ลำดับแรกของพระนวกะโพธิ
    if (p === 'B') return 'phrom'; // รหัส B อยู่ลำดับแรกของแม่ชีพรหมโพธิ
    return Object.keys(this.sections).find((s) => this.sections[s].prefix === p) || '';
  },
  // วันที่แบบ 1987-03-05 → 5 มีนาคม 2530 (พ.ศ.) ข้อความอื่นคืนค่าเดิม
  thaiDate(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return v || '';
    const months = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
    return `${Number(m[3])} ${months[Number(m[2]) - 1]} ${Number(m[1]) + 543}`;
  },
  // อายุเต็มปี จากวันเกิดแบบ 1987-03-05 (ไม่ใช่รูปแบบนี้ คืนค่า null)
  age(v) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || '');
    if (!m) return null;
    const now = new Date();
    let a = now.getFullYear() - Number(m[1]);
    if (now.getMonth() + 1 < Number(m[2]) || (now.getMonth() + 1 === Number(m[2]) && now.getDate() < Number(m[3]))) a -= 1;
    return a >= 0 && a < 130 ? a : null;
  },
  // อ่านรายชื่อจากฐานข้อมูล (คืนค่า null ถ้าต่อไม่ได้ เช่น เปิดในที่ที่ไม่มีอินเทอร์เน็ต)
  async load(query, ms, table) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms || 6000);
    try {
      const r = await fetch(`${this.url}/rest/v1/${table || 'yb_people'}?${query}`, {
        headers: { apikey: this.key, Authorization: `Bearer ${this.key}` }, signal: ctl.signal, cache: 'no-store'
      });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      return null;
    } finally {
      clearTimeout(t);
    }
  },
  async call(body) {
    const r = await fetch(`${this.url}/functions/v1/yearbook-save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', apikey: this.key },
      body: JSON.stringify(body)
    });
    let j = {};
    try { j = await r.json(); } catch (e) { /* ไม่เป็นไร */ }
    if (!r.ok) throw new Error(j.error || 'บันทึกไม่สำเร็จ');
    return j;
  }
};
