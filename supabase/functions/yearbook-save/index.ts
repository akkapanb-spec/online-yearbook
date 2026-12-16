// บันทึกข้อมูลหนังสือรุ่นออนไลน์ (ข้อความ + รูป) ลง Supabase
// ทุกคนกรอกประวัติของตัวเองได้โดยไม่ต้องใช้รหัส (ตามที่เจ้าของโครงการต้องการ)
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

const FIELDS: Record<string, { text: string[]; photos: string[] }> = {
  elders: { text: ["rank", "name", "birthday", "temple", "position", "role"], photos: ["photo", "photoGroup"] },
  nawaka: {
    text: ["name", "dhammaName", "formerName", "nickname", "birthday", "hometown", "occupation", "workplace", "inspiration", "phone", "line", "quote"],
    photos: ["photo", "photoBefore"],
  },
};
FIELDS.phrom = FIELDS.nawaka;
const PREFIX: Record<string, string> = { elders: "T", nawaka: "M", phrom: "N" };
const MAX_TEXT = 2000;
const MAX_PHOTO = 5 * 1024 * 1024;

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

async function isAdmin(key: string) {
  if (!key) return false;
  const { data } = await db.from("yb_admin").select("admin_key").eq("id", 1).single();
  return !!data && data.admin_key === key;
}
async function canEdit(code: string, key: string) {
  if (!code || !key) return false;
  if (await isAdmin(key)) return true;
  const { data } = await db.from("yb_keys").select("edit_key").eq("code", code).maybeSingle();
  return !!data && data.edit_key === key;
}

function decodePhoto(dataUrl: string) {
  const m = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl || "");
  if (!m) throw new Error("รูปแบบรูปไม่ถูกต้อง");
  const bin = Uint8Array.from(atob(m[3]), (c) => c.charCodeAt(0));
  if (bin.length > MAX_PHOTO) throw new Error("รูปใหญ่เกิน 5 MB");
  return { type: m[1], ext: m[2] === "jpeg" ? "jpg" : m[2], bin };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  let body: any;
  try { body = await req.json(); } catch { return json({ error: "bad json" }, 400); }
  const { action, code, key } = body || {};

  try {
    if (action === "check") {
      const admin = await isAdmin(key);
      if (!admin && !(await canEdit(code, key))) return json({ ok: false }, 403);
      return json({ ok: true, admin });
    }

    if (action === "list") {
      if (!(await isAdmin(key))) return json({ error: "รหัสผู้ดูแลไม่ถูกต้อง" }, 403);
      const { data: people } = await db.from("yb_people").select("code,section,sort,data,updated_at").order("section").order("sort");
      const { data: keys } = await db.from("yb_keys").select("code,edit_key");
      const k = Object.fromEntries((keys || []).map((r) => [r.code, r.edit_key]));
      return json({ people: (people || []).map((p) => ({ ...p, edit_key: k[p.code] })) });
    }

    if (action === "add") {
      if (!(await isAdmin(key))) return json({ error: "รหัสผู้ดูแลไม่ถูกต้อง" }, 403);
      const section = body.section;
      if (!PREFIX[section]) return json({ error: "หัวข้อไม่ถูกต้อง" }, 400);
      const { data: rows } = await db.from("yb_people").select("sort").eq("section", section).order("sort", { ascending: false }).limit(1);
      const sort = (rows?.[0]?.sort || 0) + 1;
      const newCode = PREFIX[section] + sort;
      const editKey = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, "0")).join("");
      const { error: e1 } = await db.from("yb_people").insert({ code: newCode, section, sort });
      if (e1) throw e1;
      const { error: e2 } = await db.from("yb_keys").insert({ code: newCode, edit_key: editKey });
      if (e2) throw e2;
      return json({ ok: true, code: newCode, edit_key: editKey });
    }

    if (action === "save") {
      if (typeof code !== "string" || !code) return json({ error: "ไม่พบรายชื่อ" }, 400);
      const { data: row } = await db.from("yb_people").select("section,data").eq("code", code).single();
      if (!row) return json({ error: "ไม่พบรายชื่อ" }, 404);
      const spec = FIELDS[row.section];
      const next: Record<string, string> = { ...(row.data || {}) };
      for (const f of spec.text) {
        if (body.data && typeof body.data[f] === "string") next[f] = body.data[f].trim().slice(0, MAX_TEXT);
      }
      const base = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/yearbook/`;
      for (const f of spec.photos) {
        const p = body.photos?.[f];
        if (p === null) { // ลบรูป
          if (next[f]?.startsWith(base)) await db.storage.from("yearbook").remove([next[f].slice(base.length)]);
          next[f] = "";
        } else if (typeof p === "string" && p) {
          const { type, ext, bin } = decodePhoto(p);
          const path = `${code}/${f}-${Date.now()}.${ext}`;
          const { error } = await db.storage.from("yearbook").upload(path, bin, { contentType: type, upsert: false });
          if (error) throw error;
          if (next[f]?.startsWith(base)) await db.storage.from("yearbook").remove([next[f].slice(base.length)]);
          next[f] = base + path;
        }
      }
      const { error } = await db.from("yb_people").update({ data: next, updated_at: new Date().toISOString() }).eq("code", code);
      if (error) throw error;
      return json({ ok: true, data: next });
    }

    // หัวข้อ 08 ความคิดเห็น / ข้อเสนอแนะ / คำชื่นชม
    if (action === "comment") {
      const kind = ["comment", "suggest", "praise"].includes(body.kind) ? body.kind : "comment";
      const message = typeof body.message === "string" ? body.message.trim().slice(0, 1500) : "";
      const name = typeof body.name === "string" ? body.name.trim().slice(0, 80) : "";
      const list = Array.isArray(body.photos) ? body.photos.filter((p: unknown) => typeof p === "string" && p).slice(0, 3) : [];
      if (message.length < 2 && !list.length) return json({ error: "กรุณาพิมพ์ข้อความ หรือแนบรูป" }, 400);
      const base = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/yearbook/`;
      const photos: string[] = [];
      for (const p of list) { // แนบรูปได้ไม่เกิน 3 รูป
        const { type, ext, bin } = decodePhoto(p);
        const path = `comments/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        const { error } = await db.storage.from("yearbook").upload(path, bin, { contentType: type, upsert: false });
        if (error) throw error;
        photos.push(base + path);
      }
      // ตอบกลับความเห็น (parent_id) ต้องตอบความเห็นหลักที่มีอยู่จริง
      let parent_id: number | null = null;
      if (body.parent_id != null) {
        const pid = Number(body.parent_id);
        const { data: parent } = await db.from("yb_comments").select("id,parent_id").eq("id", pid).maybeSingle();
        if (!parent || parent.parent_id) return json({ error: "ไม่พบความเห็นที่ตอบกลับ" }, 404);
        parent_id = pid;
      }
      const { data, error } = await db.from("yb_comments").insert({ kind, message, name, photos, parent_id }).select().single();
      if (error) throw error;
      return json({ ok: true, comment: data });
    }
    if (action === "agree") {
      const id = Number(body.id);
      if (!Number.isInteger(id) || id <= 0) return json({ error: "bad id" }, 400);
      const { data, error } = await db.rpc("yb_comment_agree", { cid: id, delta: body.undo ? -1 : 1 });
      if (error) throw error;
      return json({ ok: true, agrees: data });
    }

    // หัวข้อ 04 รอยทางแห่งศรัทธา: รูปของแต่ละกิจกรรม (ไม่เกิน 5 รูป)
    if (action === "journey") {
      const k = typeof body.key === "string" ? body.key : "";
      if (!/^d\d{1,2}-[0-9a-z]{1,12}$/.test(k)) return json({ error: "bad key" }, 400);
      const base = `${Deno.env.get("SUPABASE_URL")}/storage/v1/object/public/yearbook/`;
      const { data: row } = await db.from("yb_journey").select("photos").eq("key", k).maybeSingle();
      let photos: string[] = Array.isArray(row?.photos) ? row!.photos : [];
      const remove: string[] = Array.isArray(body.remove) ? body.remove.filter((u: unknown) => typeof u === "string") : [];
      for (const u of remove) {
        if (!photos.includes(u)) continue;
        photos = photos.filter((x) => x !== u);
        if (u.startsWith(base)) await db.storage.from("yearbook").remove([u.slice(base.length)]);
      }
      const add: string[] = Array.isArray(body.add) ? body.add.filter((p: unknown) => typeof p === "string" && p) : [];
      for (const p of add.slice(0, Math.max(0, 5 - photos.length))) {
        const { type, ext, bin } = decodePhoto(p);
        const path = `journey/${k}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
        const { error } = await db.storage.from("yearbook").upload(path, bin, { contentType: type, upsert: false });
        if (error) throw error;
        photos.push(base + path);
      }
      const { error } = await db.from("yb_journey").upsert({ key: k, photos, updated_at: new Date().toISOString() });
      if (error) throw error;
      return json({ ok: true, photos });
    }

    return json({ error: "unknown action" }, 400);
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 500);
  }
});
