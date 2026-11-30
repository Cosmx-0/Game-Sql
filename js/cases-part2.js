import {
  createRng, pick, randInt, shuffle, buildInserts,
  generateUniqueNames, DISTRICTS, DEPARTMENTS
} from "./data-gen.js";

// ==================== CHAPTERS 5 - 8 (CASES 20 - 36) ====================
export function buildPart2Cases() {
  const cases = [];

  // ---------- บทที่ 5: ORDER BY, LIMIT, IS NULL, DISTINCT (5 คดี, 85-110 แถว!) ----------
  // Case 20: ORDER BY DESC LIMIT 1 — 90 rows
  {
    const rng = createRng(501);
    const names = generateUniqueNames(rng, 89, ["จ่าโกง นอนเวร"]);
    const rows = names.map((n, i) => [i + 1, n, pick(rng, DEPARTMENTS), randInt(rng, 12, 84)]);
    rows.push([90, "จ่าโกง นอนเวร", "ธุรการ", 248]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 20, chapter: 5, code: "CASE-020",
      title: "คดีทุจริตเบิกค่าล่วงเวลา (OT)",
      concept: "ORDER BY ... DESC LIMIT", difficulty: "ปานกลาง",
      lesson: {
        summary: "ใช้ <b>ORDER BY คอลัมน์ DESC</b> เรียงจาก <b>มากไปน้อย</b> และต่อท้ายด้วย <b>LIMIT 5</b> เพื่อดูเฉพาะ 5 อันดับแรก (จากข้อมูล 90 แถว!)",
        syntax: "SELECT * FROM ชื่อตาราง ORDER BY คอลัมน์ DESC LIMIT 5",
        points: [
          "<b>DESC</b> = มากไปน้อย / <b>ASC</b> = น้อยไปมาก",
          "<b>LIMIT 1</b> = เอาแค่อันดับ 1 คนเดียว"
        ],
        example: "SELECT * FROM overtime ORDER BY hours DESC LIMIT 5"
      },
      briefing: "มีตำรวจแอบกรอกชั่วโมง OT ปลอมในตาราง <code>overtime</code> ที่มีข้อมูล <b>90 นาย</b>! จงเรียงลำดับตามคอลัมน์ <code>hours</code> จากมากไปน้อย เพื่อหาคนที่เบิก OT สูงที่สุดเป็นอันดับ 1",
      clues: [
        "ใช้ <code>ORDER BY hours DESC LIMIT 5</code> (หรือ <code>LIMIT 1</code>)"
      ],
      question: "ใครคือคนที่เบิกชั่วโมง OT สูงที่สุด?",
      answerPlaceholder: "พิมพ์ชื่อเจ้าหน้าที่",
      expectedAnswer: "จ่าโกง นอนเวร",
      setupSql: `CREATE TABLE overtime (id INTEGER PRIMARY KEY, officer_name TEXT, department TEXT, hours INTEGER);\n` + buildInserts("overtime", shuffled),
      hints: [
        "แนวคิด: เรียง overtime ตาม hours แบบ DESC แล้วใช้ LIMIT 1",
        "โครงสร้าง: SELECT * FROM overtime ORDER BY hours DESC LIMIT 1",
        "เฉลย: SELECT * FROM overtime ORDER BY hours DESC LIMIT 1\n→ อันดับ 1 คือ จ่าโกง นอนเวร (248 ชั่วโมง!)"
      ]
    });
  }

  // Case 21: WHERE + ORDER BY ASC LIMIT 1 (drill!) — 95 rows
  {
    const rng = createRng(502);
    const names = generateUniqueNames(rng, 94, ["นายชิ่ง ทิปน้อย"]);
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, ["พิซซ่าหน้าสับปะรด", "พิซซ่าเปปเปอโรนี", "พาสต้า", "สเต็ก", "ลาซานญ่า"]),
      randInt(rng, 5, 25), randInt(rng, 250, 1200)
    ]);
    // Ensure decoys who ordered พิซซ่าหน้าสับปะรด have tip >= 8
    for (const r of rows) {
      if (r[2] === "พิซซ่าหน้าสับปะรด" && r[3] < 8) r[3] = randInt(rng, 8, 20);
    }
    rows.push([95, "นายชิ่ง ทิปน้อย", "พิซซ่าหน้าสับปะรด", 1, 490]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 21, chapter: 5, code: "CASE-021",
      title: "คดีพิซซ่าหน้าสับปะรดต้องห้าม",
      concept: "WHERE + ORDER BY ASC", difficulty: "ปานกลาง",
      lesson: {
        summary: "ฝึกผสม <b>WHERE</b> กับ <b>ORDER BY ... ASC LIMIT 1</b> เพื่อหาค่าที่ <b>น้อยที่สุด</b> ภายในกลุ่มที่กรองไว้!",
        syntax: "SELECT * FROM ตาราง WHERE เงื่อนไข ORDER BY คอลัมน์ ASC LIMIT 1",
        points: [
          "ลำดับต้องเป๊ะ: <code>WHERE</code> มาก่อน <code>ORDER BY</code> และ <code>LIMIT</code> อยู่ท้ายสุดเสมอ"
        ],
        example: "SELECT * FROM receipts WHERE menu = 'พิซซ่าหน้าสับปะรด' ORDER BY tip_percent ASC LIMIT 1"
      },
      briefing: "เชฟอิตาเลียนแจ้งความว่ามีคนแอบสั่ง <b><code>'พิซซ่าหน้าสับปะรด'</code></b> ในร้าน! พนักงานจำได้ว่าคนร้ายคือคนที่สั่งเมนูนี้และ <b>ให้เปอร์เซ็นต์ทิป (<code>tip_percent</code>) น้อยที่สุด</b> จากใบเสร็จ <b>95 ใบ</b> ในตาราง <code>receipts</code>",
      clues: [
        "กรอง <code>WHERE menu = 'พิซซ่าหน้าสับปะรด'</code>",
        "เรียงจากน้อยไปมากด้วย <code>ORDER BY tip_percent ASC LIMIT 1</code>"
      ],
      question: "ใครคือลูกค้าที่สั่งพิซซ่าหน้าสับปะรดและให้ทิปน้อยที่สุด?",
      answerPlaceholder: "พิมพ์ชื่อลูกค้า (customer)",
      expectedAnswer: "นายชิ่ง ทิปน้อย",
      setupSql: `CREATE TABLE receipts (id INTEGER PRIMARY KEY, customer TEXT, menu TEXT, tip_percent INTEGER, total INTEGER);\n` + buildInserts("receipts", shuffled),
      hints: [
        "แนวคิด: กรอง menu = 'พิซซ่าหน้าสับปะรด' แล้วเรียง tip_percent จากน้อยไปมาก (ASC)",
        "โครงสร้าง: SELECT * FROM receipts WHERE menu = 'พิซซ่าหน้าสับปะรด' ORDER BY tip_percent ASC LIMIT 1",
        "เฉลย: SELECT * FROM receipts WHERE menu = 'พิซซ่าหน้าสับปะรด' ORDER BY tip_percent ASC LIMIT 1\n→ คำตอบคือ นายชิ่ง ทิปน้อย (ทิป 1%)"
      ]
    });
  }

  // Case 22: ORDER BY multi-column + OFFSET / LIMIT — 90 rows
  {
    const rng = createRng(503);
    const names = generateUniqueNames(rng, 89, ["คุณหญิงรอง แชมป์"]);
    const rows = names.map((n, i) => [i + 1, n, pick(rng, DISTRICTS), randInt(rng, 50000, 650000)]);
    rows.push([90, "เสี่ยอันดับหนึ่ง รวยสุด", "สาทร", 990000]);
    rows.push([91, "คุณหญิงรอง แชมป์", "ปทุมวัน", 880000]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 22, chapter: 5, code: "CASE-022",
      title: "คดีผู้ประมูลอันดับสองที่น่าสงสัย",
      concept: "ORDER BY DESC + LIMIT (อันดับรอง)", difficulty: "ปานกลาง",
      lesson: {
        summary: "บางครั้งคนร้ายไม่ได้อยู่อันดับ 1 แต่อยู่อันดับ 2 หรือ 3! ใช้ <b>ORDER BY ... DESC LIMIT 5</b> เพื่อดู Top 5 แล้วตรวจสอบตามเบาะแส",
        syntax: "SELECT * FROM bids ORDER BY bid_amount DESC LIMIT 5",
        points: [
          "หรือใช้ <code>LIMIT 1 OFFSET 1</code> เพื่อข้ามอันดับ 1 แล้วหยิบอันดับ 2 ออกมาตรงๆ ก็ได้!"
        ],
        example: "SELECT * FROM bids ORDER BY bid_amount DESC LIMIT 5"
      },
      briefing: "งานประมูลภาพวาดโบราณเกิดเหตุขโมยภาพก่อนส่งมอบ! ผู้ชนะอันดับ 1 มีพยานยืนยันที่อยู่ชัดเจน ตำรวจจึงสงสัย <b>ผู้ที่เสนอราคาสูงเป็นอันดับที่ 2</b> จากผู้ร่วมประมูล <b>91 คน</b> ในตาราง <code>bids</code>",
      clues: [
        "เรียง <code>bid_amount DESC</code> แล้วดูอันดับที่ 2 (<code>LIMIT 5</code> หรือ <code>LIMIT 1 OFFSET 1</code>)"
      ],
      question: "ใครคือผู้ประมูลที่เสนอราคาสูงเป็นอันดับที่ 2?",
      answerPlaceholder: "พิมพ์ชื่อผู้ประมูล (bidder)",
      expectedAnswer: "คุณหญิงรอง แชมป์",
      setupSql: `CREATE TABLE bids (id INTEGER PRIMARY KEY, bidder TEXT, district TEXT, bid_amount INTEGER);\n` + buildInserts("bids", shuffled),
      hints: [
        "แนวคิด: เรียง bids ตาม bid_amount แบบ DESC แล้วดูแถวที่ 2",
        "โครงสร้าง: SELECT * FROM bids ORDER BY bid_amount DESC LIMIT 5",
        "เฉลย: SELECT * FROM bids ORDER BY bid_amount DESC LIMIT 1 OFFSET 1\n→ อันดับ 2 คือ คุณหญิงรอง แชมป์ (880,000 บาท)"
      ]
    });
  }

  // Case 23: IS NULL — 90 rows
  {
    const rng = createRng(504);
    const names = generateUniqueNames(rng, 89, ["เสือดำ บางพลัด"]);
    const alibis = ["อยู่บ้านกับครอบครัว", "ทำงานล่วงเวลาที่บริษัท", "กินหมูกระทะกับเพื่อน", "ดูหนังรอบดึก", "ออกกำลังกายที่ฟิตเนส"];
    const rows = names.map((n, i) => {
      const prior = (i % 3 === 0) ? "มี" : "ไม่มี";
      // Decoys: people with NULL alibi have prior_record = 'ไม่มี'
      const alibi = (prior === "ไม่มี" && i % 5 === 0) ? null : pick(rng, alibis);
      return [i + 1, n, prior, alibi];
    });
    rows.push([90, "เสือดำ บางพลัด", "มี", null]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 23, chapter: 5, code: "CASE-023",
      title: "คดีปล้นร้านทองไร้พยานที่อยู่",
      concept: "IS NULL", difficulty: "ปานกลาง",
      lesson: {
        summary: "ใน SQL ค่าว่าง (ไม่มีข้อมูล) คือ <b>NULL</b> ห้ามใช้ <code>= NULL</code> เด็ดขาด ต้องใช้ <b>IS NULL</b> (หรือ <code>IS NOT NULL</code>)",
        syntax: "SELECT * FROM ตาราง WHERE alibi IS NULL AND prior_record = 'มี'",
        points: [
          "ระบบ Strict SQL ของเราจะเตือนทันทีถ้าเผลอพิมพ์ <code>= NULL</code>"
        ],
        example: "SELECT * FROM interrogations WHERE alibi IS NULL AND prior_record = 'มี'"
      },
      briefing: "ตำรวจสอบปากคำผู้ต้องสงสัยคดีปล้นร้านทองทั้งหมด <b>90 คน</b> ในตาราง <code>interrogations</code> มีหลายคนไม่มีพยานที่อยู่ แต่มีเพียง <b>คนเดียว</b> ที่ <b>ไม่มีพยานที่อยู่ (<code>alibi IS NULL</code>)</b> และ <b>มีประวัติเคยต้องคดี (<code>prior_record = 'มี'</code>)</b>",
      clues: [
        "<code>alibi IS NULL</code> และ <code>prior_record = 'มี'</code>"
      ],
      question: "ใครคือผู้ต้องสงสัยที่ไม่มีพยานที่อยู่และมีประวัติคดี?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "เสือดำ บางพลัด",
      setupSql: `CREATE TABLE interrogations (id INTEGER PRIMARY KEY, name TEXT, prior_record TEXT, alibi TEXT);\n` + buildInserts("interrogations", shuffled),
      hints: [
        "แนวคิด: ใช้ IS NULL ตรวจสอบ alibi ร่วมกับ AND prior_record = 'มี'",
        "โครงสร้าง: SELECT * FROM interrogations WHERE alibi IS NULL AND prior_record = 'มี'",
        "เฉลย: SELECT * FROM interrogations WHERE alibi IS NULL AND prior_record = 'มี'\n→ คำตอบคือ เสือดำ บางพลัด"
      ]
    });
  }

  // Case 24: IS NOT NULL + DISTINCT — 95 rows
  {
    const rng = createRng(505);
    const names = generateUniqueNames(rng, 94, ["นายคม มีแผลเป็น"]);
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, DISTRICTS), (i % 12 === 0 ? "รอยสักมังกร" : null), "ปกติ"
    ]);
    rows.push([95, "นายคม มีแผลเป็น", "บางนา", "แผลเป็นรูปสายฟ้า", "หลบหนี"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 24, chapter: 5, code: "CASE-024",
      title: "คดีรอยแผลเป็นลับ",
      concept: "IS NOT NULL + AND", difficulty: "ปานกลาง",
      lesson: {
        summary: "<b>IS NOT NULL</b> ใช้หาแถวที่ <b>มีข้อมูลระบุไว้ (ไม่ว่าง)</b> เหมาะมากเวลาส่วนใหญ่ของตารางเป็นค่าว่าง NULL",
        syntax: "SELECT * FROM ตาราง WHERE mark IS NOT NULL AND status = 'หลบหนี'",
        points: [
          "สามารถลอง <code>SELECT DISTINCT mark FROM criminals WHERE mark IS NOT NULL</code> เพื่อดูลักษณะตำหนิทั้งหมดแบบไม่ซ้ำได้ด้วย!"
        ],
        example: "SELECT * FROM criminals WHERE mark IS NOT NULL AND status = 'หลบหนี'"
      },
      briefing: "ฐานข้อมูลผู้ต้องสงสัย <code>criminals</code> มี <b>95 คน</b> ส่วนใหญ่ช่องตำหนิร่างกาย (<code>mark</code>) เป็นค่าว่าง <code>NULL</code> จงหาคนที่มี <b>ตำหนิร่างกาย (<code>mark IS NOT NULL</code>)</b> และมีสถานะ <code>status = 'หลบหนี'</code>",
      clues: [
        "<code>mark IS NOT NULL AND status = 'หลบหนี'</code>"
      ],
      question: "ใครคือผู้ต้องสงสัยที่มีตำหนิร่างกายและกำลังหลบหนี?",
      answerPlaceholder: "พิมพ์ชื่อผู้ต้องสงสัย",
      expectedAnswer: "นายคม มีแผลเป็น",
      setupSql: `CREATE TABLE criminals (id INTEGER PRIMARY KEY, name TEXT, district TEXT, mark TEXT, status TEXT);\n` + buildInserts("criminals", shuffled),
      hints: [
        "แนวคิด: ใช้ mark IS NOT NULL ร่วมกับ AND status = 'หลบหนี'",
        "โครงสร้าง: SELECT * FROM criminals WHERE mark IS NOT NULL AND status = 'หลบหนี'",
        "เฉลย: SELECT * FROM criminals WHERE mark IS NOT NULL AND status = 'หลบหนี'\n→ คำตอบคือ นายคม มีแผลเป็น"
      ]
    });
  }

  // ---------- บทที่ 6: Aggregate Functions COUNT, SUM, AVG, MAX (4 คดี, 100-140 แถว!) ----------
  // Case 25: COUNT(*) + WHERE — 120 rows
  {
    const rng = createRng(601);
    const names = generateUniqueNames(rng, 120);
    const rows = [];
    let targetCount = 0;
    for (let i = 0; i < 120; i++) {
      const dist = pick(rng, DISTRICTS);
      const speed = randInt(rng, 65, 165);
      if (dist === "บางนา" && speed > 120) targetCount++;
      rows.push([i + 1, names[i], dist, speed]);
    }
    cases.push({
      id: 25, chapter: 6, code: "CASE-025",
      title: "สถิติรถซิ่งเกินกฎหมายเขตบางนา",
      concept: "COUNT(*) + WHERE", difficulty: "ปานกลาง",
      lesson: {
        summary: "<b>COUNT(*)</b> ใช้ <b>นับจำนวนแถว</b> ที่ตรงตามเงื่อนไข — เมื่อข้อมูลมีเป็นร้อยเป็นพันแถว เราให้ SQL นับให้ในเสี้ยววินาที!",
        syntax: "SELECT COUNT(*) FROM ชื่อตาราง WHERE เงื่อนไข",
        points: [
          "<code>COUNT(*)</code> จะคืนค่าออกมาเป็นตัวเลข 1 ช่องทันที"
        ],
        example: "SELECT COUNT(*) FROM speed_cams WHERE district = 'บางนา' AND speed_kmh > 120"
      },
      briefing: "ผู้กำกับต้องการทราบสถิติด่วนจากกล้องตรวจจับความเร็ว <code>speed_cams</code> (<b>120 รายการ</b>) ว่ามีรถที่ขับในเขต <b><code>'บางนา'</code></b> ด้วยความเร็ว <b>มากกว่า 120 กม./ชม.</b> (<code>speed_kmh > 120</code>) ทั้งหมดกี่คัน?",
      clues: [
        "ใช้ <code>SELECT COUNT(*) FROM speed_cams WHERE district = 'บางนา' AND speed_kmh > 120</code>"
      ],
      question: "มีรถที่ขับเกิน 120 กม./ชม. ในเขตบางนาทั้งหมดกี่คัน? (พิมพ์เฉพาะตัวเลข)",
      answerPlaceholder: "พิมพ์จำนวนคัน เช่น 12",
      expectedAnswer: String(targetCount),
      setupSql: `CREATE TABLE speed_cams (id INTEGER PRIMARY KEY, driver TEXT, district TEXT, speed_kmh INTEGER);\n` + buildInserts("speed_cams", rows),
      hints: [
        "แนวคิด: ใช้ COUNT(*) นับแถวที่ district = 'บางนา' และ speed_kmh > 120",
        "โครงสร้าง: SELECT COUNT(*) FROM speed_cams WHERE district = 'บางนา' AND speed_kmh > 120",
        `เฉลย: SELECT COUNT(*) FROM speed_cams WHERE district = 'บางนา' AND speed_kmh > 120\n→ คำตอบคือ ${targetCount} คัน`
      ]
    });
  }

  // Case 26: SUM() + WHERE — 110 rows
  {
    const rng = createRng(602);
    const names = generateUniqueNames(rng, 110);
    const rows = [];
    let expectedSum = 0;
    for (let i = 0; i < 110; i++) {
      const status = (i % 5 === 0) ? "ยกเลิก" : "สำเร็จ";
      const amt = randInt(rng, 5, 40) * 500;
      if (status === "สำเร็จ") expectedSum += amt;
      rows.push([i + 1, names[i], amt, status]);
    }
    cases.push({
      id: 26, chapter: 6, code: "CASE-026",
      title: "ตรวจสอบยอดเงินบริจาคกองทุนตำรวจ",
      concept: "SUM() + WHERE", difficulty: "ปานกลาง",
      lesson: {
        summary: "<b>SUM(คอลัมน์)</b> ใช้ <b>บวกผลรวมตัวเลขทั้งหมด</b> ในคอลัมน์นั้น สามารถใช้คู่กับ <code>WHERE</code> เพื่อรวมเฉพาะรายการที่ต้องการ",
        syntax: "SELECT SUM(amount) FROM donations WHERE status = 'สำเร็จ'",
        points: [
          "ถ้ามี 110 รายการ มานั่งบวกมือเองไม่ไหวแน่นอน แต่ <code>SUM()</code> ใช้เวลาไม่ถึง 1 มิลลิวินาที!"
        ],
        example: "SELECT SUM(amount) FROM donations WHERE status = 'สำเร็จ'"
      },
      briefing: "ฝ่ายตรวจสอบบัญชีส่งตาราง <code>donations</code> ที่มี <b>110 รายการ</b> มาให้เช็กยอดเงินบริจาค! จงหา <b>ยอดรวมเงินบริจาค (<code>SUM(amount)</code>)</b> เฉพาะรายการที่ <code>status = 'สำเร็จ'</code>",
      clues: [
        "ใช้ <code>SUM(amount)</code> ร่วมกับ <code>WHERE status = 'สำเร็จ'</code>"
      ],
      question: "ยอดรวมเงินบริจาคที่สำเร็จทั้งหมดเป็นกี่บาท? (พิมพ์เฉพาะตัวเลข)",
      answerPlaceholder: "พิมพ์ตัวเลขยอดรวม",
      expectedAnswer: String(expectedSum),
      setupSql: `CREATE TABLE donations (id INTEGER PRIMARY KEY, donor TEXT, amount INTEGER, status TEXT);\n` + buildInserts("donations", rows),
      hints: [
        "แนวคิด: ใช้ SUM(amount) บนตาราง donations โดยกรอง status = 'สำเร็จ'",
        "โครงสร้าง: SELECT SUM(amount) FROM donations WHERE status = 'สำเร็จ'",
        `เฉลย: SELECT SUM(amount) FROM donations WHERE status = 'สำเร็จ'\n→ ยอดรวมคือ ${expectedSum} บาท`
      ]
    });
  }

  // Case 27: MAX() / MIN() — 120 rows
  {
    const rng = createRng(603);
    const names = generateUniqueNames(rng, 120);
    const rows = [];
    let maxVal = 0;
    for (let i = 0; i < 120; i++) {
      const dist = pick(rng, DISTRICTS);
      const val = randInt(rng, 10, 95) * 1000;
      if (dist === "จตุจักร" && val > maxVal) maxVal = val;
      rows.push([i + 1, names[i], dist, val]);
    }
    cases.push({
      id: 27, chapter: 6, code: "CASE-027",
      title: "หามูลค่าความเสียหายสูงสุดเขตจตุจักร",
      concept: "MAX() + WHERE", difficulty: "ปานกลาง",
      lesson: {
        summary: "<b>MAX(คอลัมน์)</b> หาค่าสูงสุด และ <b>MIN(คอลัมน์)</b> หาค่าต่ำสุดได้โดยตรงในแถวเดียว",
        syntax: "SELECT MAX(damage_baht) FROM crime_reports WHERE district = 'จตุจักร'",
        points: [
          "สามารถเขียนหลายฟังก์ชันพร้อมกันได้ เช่น <code>SELECT COUNT(*), MAX(damage_baht), MIN(damage_baht) FROM ...</code>"
        ],
        example: "SELECT MAX(damage_baht) FROM crime_reports WHERE district = 'จตุจักร'"
      },
      briefing: "ในรายงานแจ้งความ <code>crime_reports</code> (<b>120 คดี</b>) สารวัตรอยากทราบว่าคดีในเขต <b><code>'จตุจักร'</code></b> มีมูลค่าความเสียหาย (<code>damage_baht</code>) <b>สูงที่สุดกี่บาท?</b>",
      clues: [
        "ใช้ <code>SELECT MAX(damage_baht) FROM crime_reports WHERE district = 'จตุจักร'</code>"
      ],
      question: "มูลค่าความเสียหายสูงสุดในเขตจตุจักรคือกี่บาท? (พิมพ์เฉพาะตัวเลข)",
      answerPlaceholder: "พิมพ์ตัวเลขมูลค่าสูงสุด",
      expectedAnswer: String(maxVal),
      setupSql: `CREATE TABLE crime_reports (id INTEGER PRIMARY KEY, reporter TEXT, district TEXT, damage_baht INTEGER);\n` + buildInserts("crime_reports", rows),
      hints: [
        "แนวคิด: ใช้ MAX(damage_baht) กรองเฉพาะ district = 'จตุจักร'",
        "โครงสร้าง: SELECT MAX(damage_baht) FROM crime_reports WHERE district = 'จตุจักร'",
        `เฉลย: SELECT MAX(damage_baht) FROM crime_reports WHERE district = 'จตุจักร'\n→ คำตอบคือ ${maxVal} บาท`
      ]
    });
  }

  // Case 28: COUNT + SUM combined challenge — 130 rows
  {
    const rng = createRng(604);
    const names = generateUniqueNames(rng, 130);
    const rows = [];
    let totalFine = 0;
    for (let i = 0; i < 130; i++) {
      const paid = (i % 3 === 0) ? "ยังไม่จ่าย" : "จ่ายแล้ว";
      const type = pick(rng, ["ฝ่าไฟแดง", "จอดในที่ห้ามจอด", "ไม่สวมหมวกกันน็อก", "ขับเร็วเกินกำหนด"]);
      const fine = type === "ฝ่าไฟแดง" ? 2000 : (type === "ขับเร็วเกินกำหนด" ? 1500 : 500);
      if (paid === "ยังไม่จ่าย" && type === "ฝ่าไฟแดง") totalFine += fine;
      rows.push([i + 1, names[i], type, fine, paid]);
    }
    cases.push({
      id: 28, chapter: 6, code: "CASE-028",
      title: "รวมยอดใบสั่งฝ่าไฟแดงค้างชำระ",
      concept: "SUM() + AND (ฝึกซ้ำ)", difficulty: "ปานกลาง",
      lesson: {
        summary: "ฝึกใช้ <b>SUM()</b> ร่วมกับ <b>WHERE ... AND ...</b> บนใบสั่งจราจร <b>130 ใบ</b>",
        syntax: "SELECT SUM(fine) FROM tickets WHERE offense = '...' AND status = '...'",
        points: [
          "สามารถใส่ <code>COUNT(*), SUM(fine)</code> คู่กันเพื่อดูทั้งจำนวนใบสั่งและยอดเงินรวมพร้อมกันได้!"
        ],
        example: "SELECT COUNT(*), SUM(fine) FROM tickets WHERE offense = 'ฝ่าไฟแดง' AND status = 'ยังไม่จ่าย'"
      },
      briefing: "กองบังคับการจราจรมีข้อมูลใบสั่ง <b>130 รายการ</b> ในตาราง <code>tickets</code> จงหายอดเงินค่าปรับรวม (<code>SUM(fine)</code>) เฉพาะความผิด <b><code>'ฝ่าไฟแดง'</code></b> ที่ยังมีสถานะ <b><code>'ยังไม่จ่าย'</code></b>",
      clues: [
        "<code>offense = 'ฝ่าไฟแดง' AND status = 'ยังไม่จ่าย'</code>"
      ],
      question: "ยอดค่าปรับฝ่าไฟแดงที่ยังไม่จ่ายรวมเป็นกี่บาท? (พิมพ์เฉพาะตัวเลข)",
      answerPlaceholder: "พิมพ์ตัวเลขยอดรวม",
      expectedAnswer: String(totalFine),
      setupSql: `CREATE TABLE tickets (id INTEGER PRIMARY KEY, driver TEXT, offense TEXT, fine INTEGER, status TEXT);\n` + buildInserts("tickets", rows),
      hints: [
        "แนวคิด: ใช้ SUM(fine) โดยกรอง offense = 'ฝ่าไฟแดง' AND status = 'ยังไม่จ่าย'",
        "โครงสร้าง: SELECT SUM(fine) FROM tickets WHERE offense = 'ฝ่าไฟแดง' AND status = 'ยังไม่จ่าย'",
        `เฉลย: SELECT SUM(fine) FROM tickets WHERE offense = 'ฝ่าไฟแดง' AND status = 'ยังไม่จ่าย'\n→ คำตอบคือ ${totalFine} บาท`
      ]
    });
  }

  // ---------- บทที่ 7: GROUP BY & HAVING (4 คดี, 120-160 แถว!) ----------
  // Case 29: GROUP BY + SUM + ORDER BY — 130 rows
  {
    const rng = createRng(701);
    const shops = ["กาแฟอารมณ์ดี", "คาเฟ่แมวเหมียว", "ชาไข่มุกพี่หมี", "โกโก้เข้มข้น", "เบเกอรี่คุณยาย", "ชาตรานกฮูก", "น้ำปั่นสดชื่น"];
    const rows = [];
    for (let i = 1; i <= 115; i++) {
      rows.push([i, pick(rng, shops), randInt(rng, 100, 1800)]);
    }
    for (let i = 116; i <= 130; i++) {
      rows.push([i, "กาแฟมืดมิด", randInt(rng, 12000, 28000)]);
    }
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 29, chapter: 7, code: "CASE-029",
      title: "คดีร้านกาแฟบังหน้าฟอกเงิน",
      concept: "GROUP BY + SUM", difficulty: "ปานกลาง",
      lesson: {
        summary: "<b>GROUP BY</b> ใช้จัดกลุ่มแถวที่มีชื่อเหมือนกันเข้าด้วยกัน เพื่อรวมยอด (<code>SUM</code>) หรือนับจำนวน (<code>COUNT</code>) แยกตามแต่ละกลุ่ม!",
        syntax: "SELECT shop_name, SUM(amount) FROM transactions GROUP BY shop_name ORDER BY SUM(amount) DESC",
        points: [
          "คอลัมน์ที่ไม่ได้อยู่ใน <code>SUM/COUNT</code> ต้องนำไปใส่ใน <code>GROUP BY</code>",
          "ต่อท้ายด้วย <code>ORDER BY SUM(amount) DESC</code> จะเห็นร้านที่ยอดสูงที่สุดอยู่บนสุดทันที!"
        ],
        example: "SELECT shop_name, SUM(amount) FROM transactions GROUP BY shop_name ORDER BY SUM(amount) DESC"
      },
      briefing: "ปปง. ส่งประวัติโอนเงิน <b>130 รายการ</b> ในตาราง <code>transactions</code> มาให้ตรวจสอบ มีร้านกาแฟแห่งหนึ่งแอบฟอกเงินจนมียอดโอนรวมพุ่งสูงผิดปกติ จงใช้ <code>GROUP BY shop_name</code> หาร้านที่มียอดรวมสูงที่สุด",
      clues: [
        "จัดกลุ่มตาม <code>shop_name</code> แล้วหา <code>SUM(amount)</code>",
        "เรียงจากมากไปน้อยด้วย <code>ORDER BY SUM(amount) DESC</code>"
      ],
      question: "ร้านกาแฟไหนมียอดโอนรวมสูงที่สุด?",
      answerPlaceholder: "พิมพ์ชื่อร้าน (shop_name)",
      expectedAnswer: "กาแฟมืดมิด",
      setupSql: `CREATE TABLE transactions (id INTEGER PRIMARY KEY, shop_name TEXT, amount INTEGER);\n` + buildInserts("transactions", shuffled),
      hints: [
        "แนวคิด: รวมกลุ่มด้วย GROUP BY shop_name และคำนวณ SUM(amount)",
        "โครงสร้าง: SELECT shop_name, SUM(amount) FROM transactions GROUP BY shop_name ORDER BY SUM(amount) DESC",
        "เฉลย: SELECT shop_name, SUM(amount) FROM transactions GROUP BY shop_name ORDER BY SUM(amount) DESC\n→ ร้านที่ฟอกเงินคือ กาแฟมืดมิด"
      ]
    });
  }

  // Case 30: GROUP BY + COUNT (drill!) — 140 rows
  {
    const rng = createRng(702);
    const otherDists = DISTRICTS.filter(d => d !== "ห้วยขวาง");
    const types = ["ลักทรัพย์", "ฉ้อโกง", "ทำร้ายร่างกาย", "วิ่งราวทรัพย์"];
    const rows = [];
    for (let i = 1; i <= 105; i++) {
      rows.push([i, pick(rng, otherDists), pick(rng, types)]);
    }
    for (let i = 106; i <= 140; i++) {
      rows.push([i, "ห้วยขวาง", pick(rng, types)]);
    }
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 30, chapter: 7, code: "CASE-030",
      title: "วิเคราะห์พื้นที่จุดเสี่ยงอาชญากรรม",
      concept: "GROUP BY + COUNT (ฝึกซ้ำ)", difficulty: "ปานกลาง",
      lesson: {
        summary: "ฝึก <b>GROUP BY</b> คู่กับ <b>COUNT(*)</b> เพื่อนับจำนวนเหตุการณ์แยกตามแต่ละเขตจากบันทึก <b>140 คดี</b>",
        syntax: "SELECT district, COUNT(*) FROM incidents GROUP BY district ORDER BY COUNT(*) DESC",
        points: [
          "ใช้ <code>AS total</code> ตั้งชื่อเล่นให้คอลัมน์ผลนับได้ เช่น <code>COUNT(*) AS total</code>"
        ],
        example: "SELECT district, COUNT(*) AS total FROM incidents GROUP BY district ORDER BY total DESC"
      },
      briefing: "กองบัญชาการตำรวจต้องการส่งสายตรวจเพิ่มไปยังเขตที่มีเหตุอาชญากรรมเกิดขึ้น <b>บ่อยที่สุด (จำนวนครั้งมากที่สุด)</b> จากตาราง <code>incidents</code> ที่มี <b>140 รายการ</b>",
      clues: [
        "ใช้ <code>GROUP BY district</code> คู่กับ <code>COUNT(*)</code> แล้วเรียงจากมากไปน้อย"
      ],
      question: "เขตไหนมีจำนวนเหตุการณ์เกิดขึ้นมากที่สุด?",
      answerPlaceholder: "พิมพ์ชื่อเขต (district)",
      expectedAnswer: "ห้วยขวาง",
      setupSql: `CREATE TABLE incidents (id INTEGER PRIMARY KEY, district TEXT, crime_type TEXT);\n` + buildInserts("incidents", shuffled),
      hints: [
        "แนวคิด: GROUP BY district แล้วนับจำนวนด้วย COUNT(*)",
        "โครงสร้าง: SELECT district, COUNT(*) FROM incidents GROUP BY district ORDER BY COUNT(*) DESC",
        "เฉลย: SELECT district, COUNT(*) FROM incidents GROUP BY district ORDER BY COUNT(*) DESC\n→ เขตที่เกิดเหตุบ่อยที่สุดคือ ห้วยขวาง"
      ]
    });
  }

  // Case 31: GROUP BY + HAVING (1) — 130 rows
  {
    const rng = createRng(703);
    const names = generateUniqueNames(rng, 45, ["สารวัตรเทา ใต้โต๊ะ"]);
    const rows = [];
    let id = 1;
    // Generate normal officers: either < 3 transfers OR total <= 45000
    for (let i = 0; i < names.length; i++) {
      const cnt = (i % 3 === 0) ? 4 : 2;
      for (let k = 0; k < cnt; k++) {
        const amt = cnt === 4 ? randInt(rng, 3000, 9000) : randInt(rng, 30000, 60000);
        rows.push([id++, names[i], pick(rng, ["ขายของ", "ปันผล", "โบนัส"]), amt]);
      }
    }
    // Culprit: 4 transfers totaling 115,000
    rows.push([id++, "สารวัตรเทา ใต้โต๊ะ", "บ่อนซอย 9", 30000]);
    rows.push([id++, "สารวัตรเทา ใต้โต๊ะ", "ผับเถื่อน", 35000]);
    rows.push([id++, "สารวัตรเทา ใต้โต๊ะ", "วินเถื่อน", 25000]);
    rows.push([id++, "สารวัตรเทา ใต้โต๊ะ", "โต๊ะบอล", 25000]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 31, chapter: 7, code: "CASE-031",
      title: "คดีขบวนการรับส่วยข้ามเขต",
      concept: "GROUP BY ... HAVING", difficulty: "ยากขึ้น",
      lesson: {
        summary: "<b>HAVING</b> ใช้สำหรับ <b>กรองกลุ่มหลังจาก GROUP BY แล้ว</b> (ต่างจาก <code>WHERE</code> ที่กรองก่อนจัดกลุ่ม)",
        syntax: "SELECT receiver, COUNT(*), SUM(amount) FROM bribes GROUP BY receiver HAVING COUNT(*) >= 4 AND SUM(amount) > 80000",
        points: [
          "ลำดับที่ถูกต้อง: <code>SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY</code>",
          "เงื่อนไขที่มี <code>COUNT(*)</code> หรือ <code>SUM()</code> ต้องใส่ใน <code>HAVING</code> เท่านั้น!"
        ],
        example: "SELECT receiver, COUNT(*), SUM(amount) FROM bribes GROUP BY receiver HAVING COUNT(*) >= 4 AND SUM(amount) > 80000"
      },
      briefing: "ตาราง <code>bribes</code> มีรายการโอนเงิน <b>120+ รายการ</b> ของตำรวจหลายสิบนาย จงหาตำรวจนอกรีตที่รับโอนเงิน <b>ตั้งแต่ 4 ครั้งขึ้นไป (<code>COUNT(*) >= 4</code>)</b> และมียอดเงินรวม <b>มากกว่า 80000 บาท (<code>SUM(amount) > 80000</code>)</b>",
      clues: [
        "<code>GROUP BY receiver</code>",
        "<code>HAVING COUNT(*) >= 4 AND SUM(amount) > 80000</code>"
      ],
      question: "ใครคือตำรวจนอกรีตที่ตรงทั้ง 2 เงื่อนไข?",
      answerPlaceholder: "พิมพ์ชื่อผู้รับเงิน (receiver)",
      expectedAnswer: "สารวัตรเทา ใต้โต๊ะ",
      setupSql: `CREATE TABLE bribes (id INTEGER PRIMARY KEY, receiver TEXT, source TEXT, amount INTEGER);\n` + buildInserts("bribes", shuffled),
      hints: [
        "แนวคิด: GROUP BY receiver แล้วใช้ HAVING กรองทั้ง COUNT(*) >= 4 และ SUM(amount) > 80000",
        "โครงสร้าง: SELECT receiver, COUNT(*), SUM(amount) FROM bribes GROUP BY receiver HAVING COUNT(*) >= 4 AND SUM(amount) > 80000",
        "เฉลย: SELECT receiver, COUNT(*), SUM(amount) FROM bribes GROUP BY receiver HAVING COUNT(*) >= 4 AND SUM(amount) > 80000\n→ คำตอบคือ สารวัตรเทา ใต้โต๊ะ"
      ]
    });
  }

  // Case 32: WHERE + GROUP BY + HAVING (drill!) — 150 rows
  {
    const rng = createRng(704);
    const vendors = generateUniqueNames(rng, 35, ["บริษัทเงา จำกัด"]);
    const rows = [];
    let id = 1;
    for (let i = 0; i < vendors.length; i++) {
      const n = randInt(rng, 2, 5);
      for (let k = 0; k < n; k++) {
        const year = pick(rng, [2024, 2025, 2026]);
        // Keep 2026 total <= 400000 for decoys
        const amt = year === 2026 ? randInt(rng, 20000, 75000) : randInt(rng, 100000, 300000);
        rows.push([id++, vendors[i], year, amt]);
      }
    }
    rows.push([id++, "บริษัทเงา จำกัด", 2026, 280000]);
    rows.push([id++, "บริษัทเงา จำกัด", 2026, 310000]);
    rows.push([id++, "บริษัทเงา จำกัด", 2026, 260000]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 32, chapter: 7, code: "CASE-032",
      title: "คดีฮั้วประมูลจัดซื้อจัดจ้างปี 2026",
      concept: "WHERE + GROUP BY + HAVING (ฝึกซ้ำ)", difficulty: "ยากขึ้น",
      lesson: {
        summary: "ฝึกใช้ทั้ง <b>WHERE</b> (กรองปีก่อนจัดกลุ่ม) และ <b>HAVING</b> (กรองยอดรวมหลังจัดกลุ่ม) ในคำสั่งเดียวกัน!",
        syntax: "SELECT vendor, SUM(value) FROM contracts WHERE year = 2026 GROUP BY vendor HAVING SUM(value) > 500000",
        points: [
          "<code>WHERE year = 2026</code> คัดเอาเฉพาะสัญญาปี 2026 ก่อน",
          "แล้วค่อย <code>GROUP BY vendor HAVING SUM(value) > 500000</code>"
        ],
        example: "SELECT vendor, SUM(value) FROM contracts WHERE year = 2026 GROUP BY vendor HAVING SUM(value) > 500000"
      },
      briefing: "ตรวจสอบสัญญาจัดซื้อจัดจ้างกว่า <b>120 สัญญา</b> ในตาราง <code>contracts</code> จงหาบริษัทที่ได้รับงานเฉพาะในปี <b><code>2026</code></b> (<code>WHERE year = 2026</code>) โดยมีมูลค่างานรวมในปี 2026 <b>มากกว่า 500000 บาท</b>",
      clues: [
        "กรองปีด้วย <code>WHERE year = 2026</code>",
        "รวมกลุ่มด้วย <code>GROUP BY vendor HAVING SUM(value) > 500000</code>"
      ],
      question: "บริษัทใดที่ได้มูลค่างานรวมในปี 2026 เกิน 500,000 บาท?",
      answerPlaceholder: "พิมพ์ชื่อบริษัท (vendor)",
      expectedAnswer: "บริษัทเงา จำกัด",
      setupSql: `CREATE TABLE contracts (id INTEGER PRIMARY KEY, vendor TEXT, year INTEGER, value INTEGER);\n` + buildInserts("contracts", shuffled),
      hints: [
        "แนวคิด: WHERE year = 2026 -> GROUP BY vendor -> HAVING SUM(value) > 500000",
        "โครงสร้าง: SELECT vendor, SUM(value) FROM contracts WHERE year = 2026 GROUP BY vendor HAVING SUM(value) > 500000",
        "เฉลย: SELECT vendor, SUM(value) FROM contracts WHERE year = 2026 GROUP BY vendor HAVING SUM(value) > 500000\n→ คำตอบคือ บริษัทเงา จำกัด (850,000 บาท)"
      ]
    });
  }

  // ---------- บทที่ 8: JOIN, LEFT JOIN, Multi-JOIN (4 คดี, 80-150+ แถวต่อตาราง!) ----------
  // Case 33: INNER JOIN (1) — 85 officers + 85 access_logs!
  {
    const rng = createRng(801);
    const names = generateUniqueNames(rng, 84, ["หมวดหิว กินจุ"]);
    const offRows = [];
    const logRows = [];
    for (let i = 0; i < names.length; i++) {
      const badge = 1001 + i;
      const lvl = randInt(rng, 1, 3);
      const guns = randInt(rng, 1, 2);
      let outTime = randInt(rng, 1700, 2330);
      if (lvl === 3 && guns === 2 && outTime >= 2200) {
        outTime = randInt(rng, 1700, 2030);
      }
      offRows.push([badge, names[i], lvl, guns]);
      logRows.push([i + 1, badge, randInt(rng, 730, 900), outTime]);
    }
    offRows.push([1085, "หมวดหิว กินจุ", 3, 2]);
    logRows.push([85, 1085, 845, 2245]);

    cases.push({
      id: 33, chapter: 8, code: "CASE-033",
      title: "คดีแอบกินแซนด์วิชสารวัตร (เชื่อม 2 ตาราง)",
      concept: "JOIN ... ON ...", difficulty: "ยากขึ้น",
      lesson: {
        summary: "เมื่อข้อมูลถูกแยกเก็บใน <b>2 ตาราง</b> (ตารางละ 85 แถว!) ต้องเชื่อมเข้าด้วยกันด้วย <b>JOIN ตาราง2 ON ตาราง1.คอลัมน์เชื่อม = ตาราง2.คอลัมน์เชื่อม</b>",
        syntax: "SELECT * FROM officers JOIN access_logs ON officers.badge_id = access_logs.badge_id WHERE ...",
        points: [
          "ห้ามเขียน <code>FROM officers access_logs</code> — ต้องใช้ <code>JOIN ... ON ...</code> เสมอ",
          "คอลัมน์ที่เชื่อมสองตารางนี้คือ <code>badge_id</code>"
        ],
        example: "SELECT officers.name, access_logs.checkout_time FROM officers JOIN access_logs ON officers.badge_id = access_logs.badge_id WHERE security_level = 3 AND guns = 2 AND checkout_time >= 2200"
      },
      briefing: "คืนวันศุกร์เวลา <b>2200 น.</b> มีคนในโรงพัก (<b>85 นาย</b>) แอบกินแซนด์วิชสารวัตร! เรามี 2 ตารางคือ <code>officers</code> และ <code>access_logs</code> เชื่อมด้วย <code>badge_id</code> กล้องวงจรปิดเห็นคนร้ายมี <b><code>security_level = 3</code></b>, พกปืน <b><code>guns = 2</code></b>, และ <b>สแกนบัตรออกตั้งแต่ <code>2200</code> ขึ้นไป</b>",
      clues: [
        "เชื่อม <code>officers JOIN access_logs ON officers.badge_id = access_logs.badge_id</code>",
        "กรอง <code>WHERE security_level = 3 AND guns = 2 AND checkout_time >= 2200</code>"
      ],
      question: "ใครคือตำรวจที่แอบกินแซนด์วิชสารวัตร?",
      answerPlaceholder: "พิมพ์ชื่อตำรวจ",
      expectedAnswer: "หมวดหิว กินจุ",
      setupSql:
        `CREATE TABLE officers (badge_id INTEGER PRIMARY KEY, name TEXT, security_level INTEGER, guns INTEGER);\n` +
        `CREATE TABLE access_logs (log_id INTEGER PRIMARY KEY, badge_id INTEGER, checkin_time INTEGER, checkout_time INTEGER);\n` +
        buildInserts("officers", shuffle(rng, offRows)) + "\n" +
        buildInserts("access_logs", shuffle(rng, logRows)),
      hints: [
        "แนวคิด: JOIN ตาราง officers และ access_logs บน badge_id แล้วกรองทั้ง 3 เงื่อนไข",
        "โครงสร้าง: SELECT * FROM officers JOIN access_logs ON officers.badge_id = access_logs.badge_id WHERE security_level = 3 AND guns = 2 AND checkout_time >= 2200",
        "เฉลย: SELECT * FROM officers JOIN access_logs ON officers.badge_id = access_logs.badge_id WHERE security_level = 3 AND guns = 2 AND checkout_time >= 2200\n→ คำตอบคือ หมวดหิว กินจุ"
      ]
    });
  }

  // Case 34: INNER JOIN + LIKE + ORDER BY (drill!) — 90 drivers + 120 violations
  {
    const rng = createRng(802);
    const names = generateUniqueNames(rng, 89, ["เต้ ตีนผี"]);
    const drvRows = [];
    const vioRows = [];
    let vid = 1;
    for (let i = 0; i < names.length; i++) {
      const plate = `${pick(rng, ["1กก", "2ขข", "3คค", "5จจ", "7ชช"])}-${1000 + i * 9}`;
      drvRows.push([plate, names[i], pick(rng, DISTRICTS)]);
      const vCnt = randInt(rng, 1, 2);
      for (let k = 0; k < vCnt; k++) {
        vioRows.push([vid++, plate, pick(rng, ["ฝ่าไฟแดง", "จอดขาวแดง", "ขับเร็ว"]), randInt(rng, 500, 2000)]);
      }
    }
    drvRows.push(["9ซซ-6666", "เต้ ตีนผี", "ลาดพร้าว"]);
    vioRows.push([vid++, "9ซซ-6666", "ชนแล้วหนี", 50000]);

    cases.push({
      id: 34, chapter: 8, code: "CASE-034",
      title: "แกะรอยทะเบียนรถจากใบสั่งค่าปรับสูงสุด",
      concept: "JOIN + ORDER BY (ฝึกซ้ำ)", difficulty: "ยาก",
      lesson: {
        summary: "ฝึกเชื่อม 2 ตารางด้วย <b>JOIN ... ON ...</b> คู่กับ <b>WHERE</b> และ <b>ORDER BY DESC LIMIT 1</b> บนข้อมูล 90 คนขับ + 120+ ใบสั่ง!",
        syntax: "SELECT d.name, v.offense, v.fine FROM drivers d JOIN violations v ON d.plate = v.plate ORDER BY v.fine DESC LIMIT 1",
        points: [
          "ตั้งชื่อย่อตาราง <code>drivers d</code> และ <code>violations v</code> ช่วยให้เขียนคำสั่งสั้นลงเยอะ!"
        ],
        example: "SELECT d.name, d.plate, v.offense, v.fine FROM drivers d JOIN violations v ON d.plate = v.plate ORDER BY v.fine DESC LIMIT 3"
      },
      briefing: "มีข้อมูลเจ้าของรถ <b>90 คน</b> ในตาราง <code>drivers</code> และประวัติทำผิดกฎจราจรกว่า <b>130 รายการ</b> ในตาราง <code>violations</code> (เชื่อมด้วย <code>plate</code>) จงเชื่อมสองตารางเพื่อหาชื่อเจ้าของรถที่มีใบสั่ง <b>ค่าปรับ (<code>fine</code>) สูงที่สุด</b>",
      clues: [
        "เชื่อม <code>drivers</code> กับ <code>violations</code> ด้วยคอลัมน์ <code>plate</code>",
        "เรียงตาม <code>fine DESC LIMIT 1</code>"
      ],
      question: "ใครคือเจ้าของรถที่มีใบสั่งค่าปรับสูงที่สุด?",
      answerPlaceholder: "พิมพ์ชื่อเจ้าของรถ",
      expectedAnswer: "เต้ ตีนผี",
      setupSql:
        `CREATE TABLE drivers (plate TEXT PRIMARY KEY, name TEXT, district TEXT);\n` +
        `CREATE TABLE violations (id INTEGER PRIMARY KEY, plate TEXT, offense TEXT, fine INTEGER);\n` +
        buildInserts("drivers", shuffle(rng, drvRows)) + "\n" +
        buildInserts("violations", shuffle(rng, vioRows)),
      hints: [
        "แนวคิด: JOIN drivers กับ violations บน plate แล้ว ORDER BY fine DESC LIMIT 1",
        "โครงสร้าง: SELECT d.name, v.fine FROM drivers d JOIN violations v ON d.plate = v.plate ORDER BY v.fine DESC LIMIT 1",
        "เฉลย: SELECT d.name, v.fine FROM drivers d JOIN violations v ON d.plate = v.plate ORDER BY v.fine DESC LIMIT 1\n→ คำตอบคือ เต้ ตีนผี (ค่าปรับ 50,000 บาท)"
      ]
    });
  }

  // Case 35: LEFT JOIN + IS NULL — 90 visitors vs 89 exit_scans!
  {
    const rng = createRng(803);
    const names = generateUniqueNames(rng, 89, ["จอมโจรคิดส์ เมืองไทย"]);
    const visRows = [];
    const exitRows = [];
    for (let i = 0; i < names.length; i++) {
      const tk = `TK-${String(100 + i)}`;
      visRows.push([tk, names[i], `${randInt(rng, 10, 15)}:${String(randInt(rng, 10, 55))}`]);
      exitRows.push([tk, `${randInt(rng, 16, 18)}:${String(randInt(rng, 10, 55))}`]);
    }
    visRows.push(["TK-999", "จอมโจรคิดส์ เมืองไทย", "14:30"]);
    // Culprit has NO row in exit_scans!

    cases.push({
      id: 35, chapter: 8, code: "CASE-035",
      title: "คดีโจรกรรมเพชรพิพิธภัณฑ์ (หาคนที่หายไป)",
      concept: "LEFT JOIN + IS NULL", difficulty: "ยาก",
      lesson: {
        summary: "<b>LEFT JOIN</b> จะเก็บแถวฝั่งซ้ายไว้ทั้งหมด แม้ฝั่งขวาไม่มีข้อมูลคู่กัน (ฝั่งขวาจะเป็น <code>NULL</code>) ใช้คู่กับ <b>WHERE ฝั่งขวา IS NULL</b> เพื่อหาคนเดียวที่หายไปจากตาราง 90 คน!",
        syntax: "SELECT v.name FROM museum_visitors v LEFT JOIN exit_scans e ON v.ticket_id = e.ticket_id WHERE e.ticket_id IS NULL",
        points: [
          "เทคนิค <code>LEFT JOIN ... IS NULL</code> คือท่าไม้ตายของคนทำงาน SQL ตัวจริงเลยครับ!"
        ],
        example: "SELECT v.name, v.ticket_id FROM museum_visitors v LEFT JOIN exit_scans e ON v.ticket_id = e.ticket_id WHERE e.ticket_id IS NULL"
      },
      briefing: "เพชรสีน้ำเงินในพิพิธภัณฑ์หายไปหลังปิดทำการ! วันนี้มีผู้เข้าชม <b>90 คน</b> ในตาราง <code>museum_visitors</code> และทุกคนต้องสแกนบัตรออกในตาราง <code>exit_scans</code> (<b>89 คน</b>) มีเพียงคนร้าย 1 คนที่ปีนหนีทางช่องแอร์จึง <b>ไม่มีชื่อใน <code>exit_scans</code></b>",
      clues: [
        "เชื่อม <code>museum_visitors LEFT JOIN exit_scans</code> ด้วย <code>ticket_id</code>",
        "กรองหาคนที่หายไปด้วย <code>WHERE exit_scans.ticket_id IS NULL</code>"
      ],
      question: "ใครคือโจรขโมยเพชรที่ไม่มีประวัติสแกนบัตรออก?",
      answerPlaceholder: "พิมพ์ชื่อคนร้าย",
      expectedAnswer: "จอมโจรคิดส์ เมืองไทย",
      setupSql:
        `CREATE TABLE museum_visitors (ticket_id TEXT PRIMARY KEY, name TEXT, entry_time TEXT);\n` +
        `CREATE TABLE exit_scans (ticket_id TEXT PRIMARY KEY, exit_time TEXT);\n` +
        buildInserts("museum_visitors", shuffle(rng, visRows)) + "\n" +
        buildInserts("exit_scans", shuffle(rng, exitRows)),
      hints: [
        "แนวคิด: ใช้ LEFT JOIN เชื่อม museum_visitors กับ exit_scans บน ticket_id แล้วหาแถวที่ exit_scans.ticket_id IS NULL",
        "โครงสร้าง: SELECT v.name FROM museum_visitors v LEFT JOIN exit_scans e ON v.ticket_id = e.ticket_id WHERE e.ticket_id IS NULL",
        "เฉลย: SELECT v.name FROM museum_visitors v LEFT JOIN exit_scans e ON v.ticket_id = e.ticket_id WHERE e.ticket_id IS NULL\n→ คำตอบคือ จอมโจรคิดส์ เมืองไทย"
      ]
    });
  }

  // Case 36: FINAL BOSS — 3-Table JOIN + WHERE + GROUP BY + HAVING (80 citizens + 160 transfers + 80 flights!)
  {
    const rng = createRng(804);
    const names = generateUniqueNames(rng, 79, ["ดร.เมฆา เงาอัคคี"]);
    const jobs = ["นักธุรกิจ", "แพทย์", "ทนายความ", "อาจารย์มหาวิทยาลัย", "สถาปนิก", "วิศวกร"];
    const dests = ["สวิตเซอร์แลนด์", "ญี่ปุ่น", "สิงคโปร์", "อังกฤษ", "ฝรั่งเศส"];

    const citRows = [];
    const txRows = [];
    const flRows = [];
    let txId = 1;

    for (let i = 0; i < names.length; i++) {
      const cid = i + 1;
      const job = pick(rng, jobs);
      const dest = pick(rng, dests);
      citRows.push([cid, names[i], job]);
      flRows.push([cid, cid, dest]);

      // Decoys: if dest === 'สวิตเซอร์แลนด์' && job !== 'นักธุรกิจ', keep sum < 900,000
      // Meanwhile 'นักธุรกิจ' going to สวิตเซอร์แลนด์ CAN have sum > 1,500,000 (realistic decoy!)
      const nTx = 2;
      for (let k = 0; k < nTx; k++) {
        let amt;
        if (dest === "สวิตเซอร์แลนด์" && job !== "นักธุรกิจ") {
          amt = randInt(rng, 80000, 380000);
        } else {
          amt = randInt(rng, 400000, 900000);
        }
        txRows.push([txId++, cid, amt]);
      }
    }

    // Final Boss (cid = 80)
    citRows.push([80, "ดร.เมฆา เงาอัคคี", "อาจารย์มหาวิทยาลัย"]);
    flRows.push([80, 80, "สวิตเซอร์แลนด์"]);
    txRows.push([txId++, 80, 680000]);
    txRows.push([txId++, 80, 790000]);

    cases.push({
      id: 36, chapter: 8, code: "CASE-036",
      title: "คดีปิดภาค: บงการใหญ่แห่งนครบางกอก",
      concept: "3-Table JOIN + GROUP BY + HAVING", difficulty: "บอสใหญ่",
      lesson: {
        summary: "ภารกิจสุดท้ายระดับโปร! รวมทุกวิชาที่คุณฝึกมาทั้งหมด: เชื่อม <b>3 ตาราง</b> (80 พลเมือง + 160 รายการโอน + 80 เที่ยวบิน) ด้วย <code>JOIN</code> สองรอบ, กรองด้วย <code>WHERE</code>, รวมยอดด้วย <code>GROUP BY</code> และคัดตัวบอสด้วย <code>HAVING</code>",
        syntax: "SELECT c.name, SUM(b.amount) AS total\nFROM citizens c\nJOIN bank_transfers b ON c.id = b.citizen_id\nJOIN flight_logs f ON c.id = f.citizen_id\nWHERE ...\nGROUP BY c.name\nHAVING ...",
        points: [
          "ใช้ชื่อย่อ <code>c</code>, <code>b</code>, <code>f</code> จะทำให้คำสั่ง 3 ตารางอ่านง่ายเหมือนมืออาชีพ!"
        ],
        example: "SELECT c.name, SUM(b.amount) AS total FROM citizens c JOIN bank_transfers b ON c.id = b.citizen_id JOIN flight_logs f ON c.id = f.citizen_id WHERE f.destination = 'สวิตเซอร์แลนด์' AND c.occupation != 'นักธุรกิจ' GROUP BY c.name HAVING SUM(b.amount) > 1000000"
      },
      briefing: "ถึงเวลาจับตัวบอสใหญ่จากข้อมูลกว่า <b>320 แถว</b> across 3 ตาราง! เบาะแสสุดท้าย:<br>1. จองตั๋วบินไป <b><code>'สวิตเซอร์แลนด์'</code></b> (<code>flight_logs.destination</code>)<br>2. มีอาชีพ <b>ไม่ใช่ <code>'นักธุรกิจ'</code></b> (<code>citizens.occupation != 'นักธุรกิจ'</code>)<br>3. มียอดเงินโอนเข้าบัญชีใน <code>bank_transfers</code> รวมกัน <b>มากกว่า 1,000,000 บาท</b>",
      clues: [
        "เชื่อม 3 ตาราง: <code>citizens c</code> + <code>bank_transfers b</code> + <code>flight_logs f</code> ด้วย <code>citizen_id</code>",
        "<code>WHERE f.destination = 'สวิตเซอร์แลนด์' AND c.occupation != 'นักธุรกิจ'</code>",
        "<code>GROUP BY c.name HAVING SUM(b.amount) > 1000000</code>"
      ],
      question: "ใครคือผู้บงการใหญ่แห่งนครบางกอก?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลบอสใหญ่",
      expectedAnswer: "ดร.เมฆา เงาอัคคี",
      setupSql:
        `CREATE TABLE citizens (id INTEGER PRIMARY KEY, name TEXT, occupation TEXT);\n` +
        `CREATE TABLE bank_transfers (tx_id INTEGER PRIMARY KEY, citizen_id INTEGER, amount INTEGER);\n` +
        `CREATE TABLE flight_logs (flight_id INTEGER PRIMARY KEY, citizen_id INTEGER, destination TEXT);\n` +
        buildInserts("citizens", shuffle(rng, citRows)) + "\n" +
        buildInserts("bank_transfers", shuffle(rng, txRows)) + "\n" +
        buildInserts("flight_logs", shuffle(rng, flRows)),
      hints: [
        "แนวคิด: JOIN ทั้ง 3 ตาราง -> WHERE กรองปลายทางและอาชีพ -> GROUP BY c.name -> HAVING SUM(b.amount) > 1000000",
        "โครงสร้าง: SELECT c.name, SUM(b.amount) FROM citizens c JOIN bank_transfers b ON c.id = b.citizen_id JOIN flight_logs f ON c.id = f.citizen_id WHERE f.destination = 'สวิตเซอร์แลนด์' AND c.occupation != 'นักธุรกิจ' GROUP BY c.name HAVING SUM(b.amount) > 1000000",
        "เฉลย: SELECT c.name, SUM(b.amount) AS total FROM citizens c JOIN bank_transfers b ON c.id = b.citizen_id JOIN flight_logs f ON c.id = f.citizen_id WHERE f.destination = 'สวิตเซอร์แลนด์' AND c.occupation != 'นักธุรกิจ' GROUP BY c.name HAVING SUM(b.amount) > 1000000\n→ บอสใหญ่คือ ดร.เมฆา เงาอัคคี (ยอดโอนรวม 1,470,000 บาท)"
      ]
    });
  }

  return cases;
}
