// Deterministic seeded PRNG & realistic Thai police dataset helpers
// Ensures every case has 60-180+ realistic rows with near-miss decoys and a guaranteed unique culprit.

export function createRng(seed) {
  let s = seed >>> 0;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

export function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

export function shuffle(rng, arr) {
  const copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function sqlStr(v) {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  return "'" + String(v).replace(/'/g, "''") + "'";
}

export function buildInserts(tableName, rows) {
  if (!rows.length) return "";
  const chunks = [];
  for (let i = 0; i < rows.length; i += 40) {
    const slice = rows.slice(i, i + 40);
    const vals = slice.map(r => `(${r.map(sqlStr).join(", ")})`).join(",\n");
    chunks.push(`INSERT INTO ${tableName} VALUES\n${vals};`);
  }
  return chunks.join("\n");
}

const FIRST_NAMES = [
  "สมชาย", "สมศักดิ์", "วิชัย", "ประวิทย์", "อนุชา", "เกรียงไกร", "ธีรพล", "กิตติ",
  "วรพจน์", "นิรันดร์", "เอกพล", "ชาติชาย", "ปิติ", "สุชาติ", "ปรีชา", "ธนพล",
  "ณัฐพล", "พงศกร", "ศรายุทธ", "ชยพล", "ภานุวัฒน์", "อภิชาติ", "จักรพันธ์", "ทศพล",
  "มาลี", "สุดา", "พิมพ์ชนก", "อรทัย", "กานดา", "ศิริพร", "วิภา", "นงนุช",
  "แพรวา", "ชนิดา", "กมลชนก", "ธิดารัตน์", "ปิยะนุช", "สุพัตรา", "ณัฐธิดา", "วราภรณ์",
  "รัตนา", "จันทรา", "เบญจมาศ", "อารยา", "ดวงกมล", "ชุติมา", "นภาพร", "พรทิพย์"
];

const LAST_NAMES = [
  "ใจดี", "รักสงบ", "มั่นคง", "สุขสันต์", "เจริญสุข", "ทองดี", "ศรีสุวรรณ", "วงศ์สวัสดิ์",
  "พงษ์ไพบูลย์", "รัตนโชติ", "บุญมี", "พูนทรัพย์", "แสงทอง", "มีสุข", "ยิ่งเจริญ", "สว่างจิต",
  "อินทรีย์", "จันทน์หอม", "แก้วมณี", "พิทักษ์ไทย", "ชัยชนะ", "อัศวเมธา", "กิตติคุณ", "วรโชติ",
  "สุวรรณภูมิ", "เลิศล้ำ", "ประเสริฐศรี", "เพชรรัตน์", "ธนากูล", "สืบสาย", "นรินทร์", "ไพศาล"
];

export function generateUniqueNames(rng, count, exclude = []) {
  const used = new Set(exclude);
  const out = [];
  let guard = 0;
  while (out.length < count && guard < count * 20) {
    guard++;
    const name = `${pick(rng, FIRST_NAMES)} ${pick(rng, LAST_NAMES)}`;
    if (!used.has(name)) {
      used.add(name);
      out.push(name);
    }
  }
  return out;
}

export const DISTRICTS = [
  "ปทุมวัน", "บางรัก", "สาทร", "ห้วยขวาง", "จตุจักร", "ลาดพร้าว",
  "บางนา", "พระโขนง", "ธนบุรี", "บางพลัด", "ดุสิต", "พญาไท"
];

export const COLORS = ["ขาว", "ดำ", "บรอนซ์", "เทา", "แดง", "น้ำเงิน", "เขียว", "เหลือง"];
export const CAR_BRANDS = ["Toyota", "Honda", "Mazda", "Nissan", "Ford", "Isuzu", "Mitsubishi", "Suzuki", "BMW", "Mercedes"];
export const DEPARTMENTS = ["สืบสวน", "จราจร", "ปราบปราม", "สายตรวจ", "ธุรการ", "ไอที", "พิสูจน์หลักฐาน", "บัญชี"];
export const PLATE_PREFIXES = ["กข", "ขค", "งจ", "ฉช", "ซฌ", "ญฎ", "ฐฑ", "ณด", "ตถ", "ทธ", "นบ", "ปผ"];
