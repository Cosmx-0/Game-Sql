import {
  createRng, pick, randInt, shuffle, buildInserts,
  generateUniqueNames, DISTRICTS, COLORS, CAR_BRANDS, DEPARTMENTS, PLATE_PREFIXES
} from "./data-gen.js";

// ==================== CHAPTERS 1 - 4 (CASES 1 - 19) ====================
export function buildPart1Cases() {
  const cases = [];

  // ---------- บทที่ 1: ปฐมบท SELECT & FROM (3 คดี) ----------
  cases.push({
    id: 1, chapter: 1, code: "CASE-001",
    title: "คดีข้าวเหนียวมะม่วงหายจากห้องพักเวร",
    concept: "SELECT * FROM", difficulty: "เริ่มต้น",
    lesson: {
      summary: "คำสั่งแรกสุดของ SQL คือ <b>SELECT * FROM ชื่อตาราง</b> ใช้สำหรับเปิดดูข้อมูลทั้งหมดทุกคอลัมน์ในตาราง",
      syntax: "SELECT * FROM ชื่อตาราง",
      points: [
        "<b>SELECT</b> = เลือกข้อมูลที่ต้องการแสดง",
        "<b>*</b> (ดอกจัน) = แสดงทุกคอลัมน์ทั้งหมด",
        "<b>FROM</b> = ระบุชื่อตารางที่ต้องการดึงข้อมูล"
      ],
      example: "SELECT * FROM suspects"
    },
    briefing: "เมื่อเช้าข้าวเหนียวมะม่วงเจ้าดังของสารวัตรหายไปจากตู้เย็นห้องพักเวร! เรารวบรวมผู้ต้องสงสัยที่อยู่ใกล้ห้องพักเวรไว้ในตาราง <code>suspects</code> ลองเปิดดูตารางทั้งหมดแล้วอ่านคอลัมน์ <code>note</code> เพื่อจับตัวคนร้าย",
    clues: [
      "พยานเห็นคนร้ายเดินออกมาพร้อมคราบกะทิและเศษมะม่วงติดมุมปาก",
      "ดึงข้อมูลทั้งหมดด้วย <code>SELECT * FROM suspects</code>"
    ],
    question: "ใครคือคนร้ายที่แอบกินข้าวเหนียวมะม่วง?",
    answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
    expectedAnswer: "จ่าป๋อง พุงกลม",
    setupSql: `
      CREATE TABLE suspects (id INTEGER PRIMARY KEY, name TEXT, role TEXT, note TEXT);
      INSERT INTO suspects VALUES
      (1, 'หมวดก้อง เก่งกล้า', 'ร้อยเวร', 'กำลังพิมพ์รายงานคดีอยู่หน้าคอม'),
      (2, 'ดาบต้อย ตรงเวลา', 'สายตรวจ', 'เพิ่งกลับมาจากลาดตระเวนตลาด'),
      (3, 'จ่าป๋อง พุงกลม', 'เสมียน', 'มุมปากมีคราบกะทิและเศษมะม่วงสุก'),
      (4, 'หมวดฟ้า ใสสะอาด', 'สืบสวน', 'แพ้มะม่วงอย่างรุนแรง'),
      (5, 'ลุงชิด รปภ.', 'รปภ.', 'เฝ้าประตูหน้าโรงพักตลอดเช้า'),
      (6, 'น้องมิ้น ธุรการ', 'ธุรการ', 'ชงชาเขียวอยู่ที่ชั้น 2'),
      (7, 'ดาบเข้ม ขยันยิ่ง', 'จราจร', 'โบกรถอยู่หน้าโรงเรียน'),
      (8, 'หมวดปาล์ม ใจเย็น', 'สืบสวน', 'เพิ่งมาถึงโรงพักตอน 9 โมง');
    `,
    hints: [
      "แนวคิด: เปิดดูข้อมูลทั้งหมดในตาราง suspects เพื่อดูเบาะแสในคอลัมน์ note",
      "โครงสร้าง: SELECT * FROM [ชื่อตาราง]",
      "เฉลย: SELECT * FROM suspects\n→ คนที่มีคราบกะทิและเศษมะม่วงคือ จ่าป๋อง พุงกลม"
    ]
  });

  // Case 2: SELECT specific columns (18 rows)
  {
    const rng = createRng(102);
    const names = generateUniqueNames(rng, 17, ["นนท์ นักแกล้ง"]);
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, DEPARTMENTS), randInt(rng, 1, 5),
      `D-${10 + i}`, `PRT-${String(10 + i).padStart(2, "0")}`, pick(rng, ["เช้า", "บ่าย", "ดึก"])
    ]);
    rows.push([18, "นนท์ นักแกล้ง", "ไอที", 3, "D-99", "PRT-99", "บ่าย"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 2, chapter: 1, code: "CASE-002",
      title: "คดีใบปลิวปริศนาหน้าโรงพัก",
      concept: "SELECT col1, col2", difficulty: "เริ่มต้น",
      lesson: {
        summary: "เมื่อตารางมีหลายคอลัมน์จนตาลาย เราสามารถเลือกดู <b>เฉพาะคอลัมน์ที่ต้องการ</b> ได้โดยคั่นด้วยเครื่องหมายจุลภาค (,)",
        syntax: "SELECT คอลัมน์1, คอลัมน์2 FROM ชื่อตาราง",
        points: [
          "ระบุชื่อคอลัมน์แทนเครื่องหมาย <code>*</code> เช่น <code>SELECT name, printer_code</code>",
          "คั่นแต่ละคอลัมน์ด้วย <code>,</code> และห้ามใส่ <code>,</code> ท้ายคอลัมน์สุดท้าย"
        ],
        example: "SELECT name, printer_code FROM staff"
      },
      briefing: "มีคนแอบพิมพ์ใบปลิวล้อเลียนผู้กำกับมาแปะทั่วโรงพัก! ฝ่ายพิสูจน์หลักฐานตรวจพบรหัสลายน้ำเครื่องพิมพ์คือ <code>PRT-99</code> ลองเลือกดูเฉพาะคอลัมน์ <code>name</code> และ <code>printer_code</code> จากตาราง <code>staff</code>",
      clues: [
        "รหัสลายน้ำบนใบปลิวคือ <code>PRT-99</code>",
        "เลือกดูเฉพาะ <code>name, printer_code</code> เพื่อให้หาง่ายขึ้น"
      ],
      question: "ใครคือเจ้าของรหัสเครื่องพิมพ์ PRT-99?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "นนท์ นักแกล้ง",
      setupSql: `CREATE TABLE staff (id INTEGER PRIMARY KEY, name TEXT, department TEXT, floor INTEGER, desk_no TEXT, printer_code TEXT, shift TEXT);\n` + buildInserts("staff", shuffled),
      hints: [
        "แนวคิด: ดึงเฉพาะคอลัมน์ name และ printer_code จากตาราง staff",
        "โครงสร้าง: SELECT name, printer_code FROM staff",
        "เฉลย: SELECT name, printer_code FROM staff\n→ เจ้าของรหัส PRT-99 คือ นนท์ นักแกล้ง"
      ]
    });
  }

  // Case 3: SELECT with AS alias + WHERE intro teaser (25 rows)
  {
    const rng = createRng(103);
    const names = generateUniqueNames(rng, 24, ["ป้าจุ๋ม แม่บ้าน"]);
    const rows = names.map((n, i) => [
      i + 1, n, `KEY-${200 + i}`, pick(rng, ["ชั้น 1", "ชั้น 2", "ชั้น 3", "ชั้น 4"])
    ]);
    rows.push([25, "ป้าจุ๋ม แม่บ้าน", "KEY-777", "ห้องนิรภัย"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 3, chapter: 1, code: "CASE-003",
      title: "คดีกุญแจห้องเก็บของหาย",
      concept: "SELECT ... AS", difficulty: "เริ่มต้น",
      lesson: {
        summary: "เราสามารถตั้ง <b>ชื่อเล่นให้คอลัมน์ (Alias)</b> ด้วยคำสั่ง <b>AS</b> เพื่อให้ตารางผลลัพธ์อ่านง่ายขึ้น",
        syntax: "SELECT คอลัมน์1 AS ชื่อใหม่1, คอลัมน์2 AS ชื่อใหม่2 FROM ชื่อตาราง",
        points: [
          "<code>SELECT holder_name AS suspect, key_code AS code FROM key_logs</code>",
          "การใช้ <code>AS</code> ไม่ได้แก้ชื่อคอลัมน์จริงในฐานข้อมูล แค่เปลี่ยนชื่อหัวตารางตอนแสดงผล"
        ],
        example: "SELECT holder_name AS suspect, key_code FROM key_logs"
      },
      briefing: "กุญแจรหัส <code>KEY-777</code> สำหรับไขห้องนิรภัยถูกเบิกออกไปแล้วไม่คืน! ลองดึงคอลัมน์ <code>holder_name</code> (ตั้งชื่อเล่นด้วย <code>AS</code>) คู่กับ <code>key_code</code> และ <code>room</code> จากตาราง <code>key_logs</code> เพื่อหาตัวคนเบิก",
      clues: [
        "มองหารหัสกุญแจ <code>KEY-777</code> หรือห้อง <code>ห้องนิรภัย</code>",
        "ฝึกใช้ <code>SELECT holder_name AS name, key_code, room FROM key_logs</code>"
      ],
      question: "ใครคือคนที่เบิกกุญแจ KEY-777?",
      answerPlaceholder: "พิมพ์ชื่อผู้เบิกกุญแจ",
      expectedAnswer: "ป้าจุ๋ม แม่บ้าน",
      setupSql: `CREATE TABLE key_logs (id INTEGER PRIMARY KEY, holder_name TEXT, key_code TEXT, room TEXT);\n` + buildInserts("key_logs", shuffled),
      hints: [
        "แนวคิด: ดึง holder_name, key_code, room จากตาราง key_logs (หรือลองใส่ WHERE key_code = 'KEY-777' ก็ได้!)",
        "โครงสร้าง: SELECT holder_name AS name, key_code, room FROM key_logs",
        "เฉลย: SELECT holder_name AS name, key_code, room FROM key_logs WHERE key_code = 'KEY-777'\n→ คำตอบคือ ป้าจุ๋ม แม่บ้าน"
      ]
    });
  }

  // ---------- บทที่ 2: การกรองข้อมูล WHERE (5 คดี, 65-85 แถว!) ----------
  // Case 4: WHERE = text (1) — 75 rows
  {
    const rng = createRng(201);
    const names = generateUniqueNames(rng, 74, ["ป้าแจ๋ว ขายกล้วยแขก"]);
    const nonPurple = COLORS.filter(c => c !== "ม่วง");
    const rows = names.map((n, i) => [
      `${pick(rng, PLATE_PREFIXES)}-${1000 + i * 7}`, n, pick(rng, CAR_BRANDS), pick(rng, nonPurple)
    ]);
    rows.push(["ฉช-4412", "ป้าแจ๋ว ขายกล้วยแขก", "Nissan", "ม่วง"]);
    const shuffled = shuffle(rng, rows);
    cases.push({
      id: 4, chapter: 2, code: "CASE-004",
      title: "คดีรถเก๋งจอดขวางทางรถสายตรวจ",
      concept: "WHERE = (ข้อความ)", difficulty: "เริ่มต้น",
      lesson: {
        summary: "ตั้งแต่คดีนี้เป็นต้นไป ข้อมูลจะมี <b>60–150+ แถว</b> ทำให้ไล่สายตาหาเองไม่ได้แล้ว! ใช้คำสั่ง <b>WHERE คอลัมน์ = 'ข้อความ'</b> เพื่อกรองหาเป้าหมายทันที",
        syntax: "SELECT * FROM ชื่อตาราง WHERE คอลัมน์ = 'ข้อความ'",
        points: [
          "วาง <code>WHERE</code> ต่อท้าย <code>FROM ชื่อตาราง</code>",
          "ค่าข้อความ (String) ต้องใช้ <b>เครื่องหมายคำพูดเดี่ยว <code>'...'</code></b> เสมอ (ห้ามใช้ <code>\"...\"</code>!)"
        ],
        example: "SELECT * FROM vehicles WHERE color = 'ม่วง'"
      },
      briefing: "มีรถจอดขวางทางออกรถสายตรวจ! ตอนนี้ในฐานข้อมูล <code>vehicles</code> มีรถจดทะเบียนถึง <b>75 คัน</b> กล้องวงจรปิดเห็นชัดว่าเป็นรถสี <b>ม่วง</b> จงใช้ <code>WHERE</code> หาเจ้าของรถคันนี้",
      clues: [
        "กรองคอลัมน์ <code>color</code> ให้เท่ากับ <code>'ม่วง'</code> (อย่าลืมเครื่องหมายคำพูดเดี่ยว <code>' '</code>)"
      ],
      question: "ใครคือเจ้าของรถสีม่วง?",
      answerPlaceholder: "พิมพ์ชื่อเจ้าของรถ (owner_name)",
      expectedAnswer: "ป้าแจ๋ว ขายกล้วยแขก",
      setupSql: `CREATE TABLE vehicles (plate TEXT PRIMARY KEY, owner_name TEXT, brand TEXT, color TEXT);\n` + buildInserts("vehicles", shuffled),
      hints: [
        "แนวคิด: ใช้ WHERE กรองคอลัมน์ color = 'ม่วง' จากตาราง vehicles",
        "โครงสร้าง: SELECT * FROM vehicles WHERE color = '...'",
        "เฉลย: SELECT * FROM vehicles WHERE color = 'ม่วง'\n→ เจ้าของรถคือ ป้าแจ๋ว ขายกล้วยแขก"
      ]
    });
  }

  // Case 5: WHERE = text (2) — 80 rows (drill!)
  {
    const rng = createRng(202);
    const names = generateUniqueNames(rng, 79, ["ดร.อรุณ แสงดาว"]);
    const jobs = ["วิศวกร", "พนักงานบัญชี", "ครู", "พ่อค้า", "นักออกแบบ", "โปรแกรมเมอร์", "เภสัชกร", "ช่างภาพ", "เชฟ"];
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, jobs), pick(rng, DISTRICTS), randInt(rng, 22, 62)
    ]);
    rows.push([80, "ดร.อรุณ แสงดาว", "นักดาราศาสตร์", "พญาไท", 45]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 5, chapter: 2, code: "CASE-005",
      title: "คดีกล้องดูดาวหายจากหอดูดาว",
      concept: "WHERE = (ฝึกซ้ำ)", difficulty: "เริ่มต้น",
      lesson: {
        summary: "ฝึกใช้ <b>WHERE คอลัมน์ = 'ข้อความ'</b> ให้คล่องมือ! คราวนี้ลองค้นหาจากคอลัมน์อาชีพ (<code>occupation</code>) ในฐานข้อมูลประชากร 80 คน",
        syntax: "SELECT * FROM citizens WHERE occupation = 'อาชีพ'",
        points: [
          "พิมพ์ชื่อคอลัมน์ให้ตรงตามแผง 'ตารางข้อมูล' ด้านขวา",
          "ข้อความภาษาไทยต้องสะกดให้เป๊ะภายใน <code>'...'</code>"
        ],
        example: "SELECT * FROM citizens WHERE occupation = 'วิศวกร'"
      },
      briefing: "กล้องโทรทรรศน์ราคาแพงหายไปจากหอดูดาวกลางเมือง! พยานบอกว่าคนร้ายรู้วิธีถอดประกอบเลนส์อย่างเชี่ยวชาญและมีอาชีพเป็น <b>นักดาราศาสตร์</b> ค้นหาตัวคนร้ายในตาราง <code>citizens</code> ที่มีข้อมูล 80 คน",
      clues: [
        "ค้นหาแถวที่ <code>occupation = 'นักดาราศาสตร์'</code> ในตาราง <code>citizens</code>"
      ],
      question: "ใครคือคนที่มีอาชีพนักดาราศาสตร์?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "ดร.อรุณ แสงดาว",
      setupSql: `CREATE TABLE citizens (id INTEGER PRIMARY KEY, name TEXT, occupation TEXT, district TEXT, age INTEGER);\n` + buildInserts("citizens", shuffled),
      hints: [
        "แนวคิด: ใช้ WHERE กรองคอลัมน์ occupation ให้เท่ากับ 'นักดาราศาสตร์'",
        "โครงสร้าง: SELECT * FROM citizens WHERE occupation = '...'",
        "เฉลย: SELECT * FROM citizens WHERE occupation = 'นักดาราศาสตร์'\n→ คำตอบคือ ดร.อรุณ แสงดาว"
      ]
    });
  }

  // Case 6: WHERE > number (1) — 75 rows
  {
    const rng = createRng(203);
    const names = generateUniqueNames(rng, 74, ["ผู้หมวดเป้ คาเฟอีน"]);
    const items = ["กาแฟ 3-in-1", "ชาเขียวซอง", "กาแฟดำ", "โอวัลติน", "น้ำดื่มแพ็ค", "ขนมเบรกประชุม", "กาแฟกระป๋อง"];
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, DEPARTMENTS), pick(rng, items), randInt(rng, 250, 2950)
    ]);
    rows.push([75, "ผู้หมวดเป้ คาเฟอีน", "สืบสวน", "เมล็ดกาแฟนำเข้าเอธิโอเปีย", 9800]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 6, chapter: 2, code: "CASE-006",
      title: "คดีงบกาแฟโรงพักรั่วไหล",
      concept: "WHERE > (ตัวเลข)", difficulty: "เริ่มต้น",
      lesson: {
        summary: "เมื่อเปรียบเทียบ <b>ตัวเลข</b> ใน WHERE ใช้เครื่องหมาย <code>&gt;</code>, <code>&gt;=</code>, <code>&lt;</code>, <code>&lt;=</code> และ <b>ไม่ต้องใส่เครื่องหมายคำพูด</b> รอบตัวเลข",
        syntax: "SELECT * FROM ชื่อตาราง WHERE คอลัมน์ตัวเลข > 3000",
        points: [
          "ตัวเลขเขียนตรงๆ เช่น <code>amount > 3000</code> (ห้ามใส่ลูกน้ำ <code>3,000</code>)",
          "<code>&gt;</code> = มากกว่า (ไม่รวม 3000) / <code>&gt;=</code> = มากกว่าหรือเท่ากับ"
        ],
        example: "SELECT * FROM expenses WHERE amount > 3000"
      },
      briefing: "เดือนนี้มีรายการเบิกค่าเครื่องดื่มทั้งหมด <b>75 รายการ</b> ในตาราง <code>expenses</code> แต่กฎกำหนดให้เบิกได้ไม่เกิน <b>3,000 บาท</b> จงหาว่าใครเบิกเงิน <b>มากกว่า 3000</b> บาท",
      clues: [
        "กรองตาราง <code>expenses</code> ด้วยเงื่อนไข <code>amount > 3000</code>"
      ],
      question: "ใครคือคนที่เบิกค่าเครื่องดื่มเกิน 3,000 บาท?",
      answerPlaceholder: "พิมพ์ชื่อผู้เบิก (requester)",
      expectedAnswer: "ผู้หมวดเป้ คาเฟอีน",
      setupSql: `CREATE TABLE expenses (id INTEGER PRIMARY KEY, requester TEXT, department TEXT, item TEXT, amount INTEGER);\n` + buildInserts("expenses", shuffled),
      hints: [
        "แนวคิด: หาแถวที่ amount มากกว่า 3000 ในตาราง expenses",
        "โครงสร้าง: SELECT * FROM expenses WHERE amount > 3000",
        "เฉลย: SELECT * FROM expenses WHERE amount > 3000\n→ คำตอบคือ ผู้หมวดเป้ คาเฟอีน (เบิกไป 9,800 บาท)"
      ]
    });
  }

  // Case 7: WHERE < number (2) — 80 rows
  {
    const rng = createRng(204);
    const names = generateUniqueNames(rng, 79, ["น้องกาย เด็กอัจฉริยะ"]);
    const rows = names.map((n, i) => [
      i + 1, n, randInt(rng, 21, 58), pick(rng, DISTRICTS), randInt(rng, 60, 98)
    ]);
    rows.push([80, "น้องกาย เด็กอัจฉริยะ", 16, "ปทุมวัน", 99]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 7, chapter: 2, code: "CASE-007",
      title: "คดีแฮกเกอร์วัยรุ่นเจาะระบบไฟจราจร",
      concept: "WHERE < (ตัวเลข)", difficulty: "เริ่มต้น",
      lesson: {
        summary: "ฝึกเปรียบเทียบตัวเลขด้วยเครื่องหมายน้อยกว่า <b>&lt;</b> (หรือ <code>&lt;=</code> น้อยกว่าหรือเท่ากับ) บนฐานข้อมูลผู้เข้าแข่งขันเขียนโค้ด 80 คน",
        syntax: "SELECT * FROM ชื่อตาราง WHERE age < 18",
        points: [
          "<code>age < 18</code> หมายถึง อายุน้อยกว่า 18 ปี (ไม่รวม 18)",
          "<code>age <= 18</code> หมายถึง อายุ 18 ปีลงมา (รวม 18)"
        ],
        example: "SELECT * FROM coders WHERE age < 18"
      },
      briefing: "ไฟจราจรแยกอโศกถูกแฮกให้กระพริบเป็นเพลง! ร่องรอยไอพีชี้ไปยังผู้เข้าแข่งขันเขียนโค้ดในตาราง <code>coders</code> (80 คน) โดยพยานยืนยันว่าแฮกเกอร์ยังเป็นเยาวชน <b>อายุต่ำกว่า 18 ปี</b>",
      clues: [
        "กรองตาราง <code>coders</code> ด้วยเงื่อนไข <code>age < 18</code>"
      ],
      question: "ใครคือแฮกเกอร์ที่มีอายุต่ำกว่า 18 ปี?",
      answerPlaceholder: "พิมพ์ชื่อแฮกเกอร์",
      expectedAnswer: "น้องกาย เด็กอัจฉริยะ",
      setupSql: `CREATE TABLE coders (id INTEGER PRIMARY KEY, name TEXT, age INTEGER, district TEXT, score INTEGER);\n` + buildInserts("coders", shuffled),
      hints: [
        "แนวคิด: ใช้ WHERE กรองคอลัมน์ age ให้น้อยกว่า 18",
        "โครงสร้าง: SELECT * FROM coders WHERE age < 18",
        "เฉลย: SELECT * FROM coders WHERE age < 18\n→ คำตอบคือ น้องกาย เด็กอัจฉริยะ (อายุ 16 ปี)"
      ]
    });
  }

  // Case 8: WHERE != (not equal) — 75 rows
  {
    const rng = createRng(205);
    const names = generateUniqueNames(rng, 74, ["จ่าหลับ หนีเวร"]);
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, DEPARTMENTS), "เข้าเวรปกติ", randInt(rng, 800, 815)
    ]);
    rows.push([75, "จ่าหลับ หนีเวร", "สายตรวจ", "ขาดเวร", 0]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 8, chapter: 2, code: "CASE-008",
      title: "คดีตำรวจหายตัวระหว่างเข้าเวร",
      concept: "WHERE != (ไม่เท่ากับ)", difficulty: "ง่าย",
      lesson: {
        summary: "บางครั้งเราอยากหาคนที่ <b>แตกต่างจากคนอื่นทั้งหมด</b> ให้ใช้เครื่องหมาย <b>!=</b> (ไม่เท่ากับ) หรือ <code>&lt;&gt;</code>",
        syntax: "SELECT * FROM ชื่อตาราง WHERE status != 'เข้าเวรปกติ'",
        points: [
          "<code>!=</code> อ่านว่า 'ไม่เท่ากับ'",
          "มีประโยชน์มากเวลาที่คนส่วนใหญ่ 99% มีค่าเหมือนกันหมด แต่เราอยากหาแกะดำแค่ 1 คน!"
        ],
        example: "SELECT * FROM attendance WHERE status != 'เข้าเวรปกติ'"
      },
      briefing: "ในบันทึกการเข้าเวร <code>attendance</code> ของเจ้าหน้าที่ <b>75 นาย</b> ทุกคนมีสถานะเป็น <code>'เข้าเวรปกติ'</code> ยกเว้นคนร้ายเพียง 1 คน! จงใช้เครื่องหมาย <code>!=</code> หาว่าใครที่มีสถานะ <b>ไม่ใช่</b> <code>'เข้าเวรปกติ'</code>",
      clues: [
        "ใช้ <code>WHERE status != 'เข้าเวรปกติ'</code> ในตาราง <code>attendance</code>"
      ],
      question: "ใครคือเจ้าหน้าที่ที่ไม่ได้เข้าเวรปกติ?",
      answerPlaceholder: "พิมพ์ชื่อเจ้าหน้าที่",
      expectedAnswer: "จ่าหลับ หนีเวร",
      setupSql: `CREATE TABLE attendance (id INTEGER PRIMARY KEY, officer_name TEXT, department TEXT, status TEXT, checkin_time INTEGER);\n` + buildInserts("attendance", shuffled),
      hints: [
        "แนวคิด: ใช้ != เพื่อคัดคนที่มี status ไม่เท่ากับ 'เข้าเวรปกติ'",
        "โครงสร้าง: SELECT * FROM attendance WHERE status != 'เข้าเวรปกติ'",
        "เฉลย: SELECT * FROM attendance WHERE status != 'เข้าเวรปกติ'\n→ คำตอบคือ จ่าหลับ หนีเวร"
      ]
    });
  }

  // ---------- บทที่ 3: เงื่อนไขหลายชั้น AND / OR (5 คดี, 85-110 แถว!) ----------
  // Case 9: WHERE ... AND ... (2 conditions) — 90 rows
  {
    const rng = createRng(301);
    const names = generateUniqueNames(rng, 89, ["สมหมาย สายลับ"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      let dist = pick(rng, DISTRICTS);
      let shirt = pick(rng, ["ขาว", "ดำ", "น้ำเงิน", "เทา", "เขียว"]);
      // Ensure no decoy has BOTH สาทร AND ดำ
      if (dist === "สาทร" && shirt === "ดำ") shirt = "ขาว";
      rows.push([i + 1, names[i], dist, shirt, randInt(rng, 160, 185)]);
    }
    rows.push([90, "สมหมาย สายลับ", "สาทร", "ดำ", 174]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 9, chapter: 3, code: "CASE-009",
      title: "คดีขโมยกระเป๋าแบรนด์เนมย่านสาทร",
      concept: "WHERE ... AND ... (2 เงื่อนไข)", difficulty: "ง่าย",
      lesson: {
        summary: "เมื่อข้อมูลมีเกือบร้อยคน เบาะแสเดียวจะเจอผู้ต้องสงสัยหลายคน! ใช้ <b>AND</b> เพื่อเชื่อม 2 เงื่อนไขให้ต้องเป็นจริงพร้อมกัน (จำไว้: พิมพ์ <code>WHERE</code> แค่ครั้งเดียว!)",
        syntax: "SELECT * FROM ชื่อตาราง WHERE เงื่อนไข1 AND เงื่อนไข2",
        points: [
          "ห้ามพิมพ์ <code>WHERE</code> ซ้ำหลัง <code>AND</code>",
          "ทั้งเงื่อนไขซ้ายและขวาต้องเป็นจริงพร้อมกันถึงจะถูกเลือก"
        ],
        example: "SELECT * FROM sightings WHERE district = 'สาทร' AND shirt_color = 'ดำ'"
      },
      briefing: "เกิดเหตุกระชากกระเป๋าแบรนด์เนม! ในตาราง <code>sightings</code> มีผู้ต้องสงสัย <b>90 คน</b> หลายคนอยู่เขตสาทร และหลายคนใส่เสื้อสีดำ แต่มีเพียง <b>คนเดียว</b> ที่อยู่เขต <b><code>'สาทร'</code></b> และใส่เสื้อสี <b><code>'ดำ'</code></b> พร้อมกัน",
      clues: [
        "<code>district = 'สาทร'</code> และ <code>shirt_color = 'ดำ'</code>"
      ],
      question: "ใครคือคนร้ายที่กระชากกระเป๋า?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "สมหมาย สายลับ",
      setupSql: `CREATE TABLE sightings (id INTEGER PRIMARY KEY, name TEXT, district TEXT, shirt_color TEXT, height_cm INTEGER);\n` + buildInserts("sightings", shuffled),
      hints: [
        "แนวคิด: ใช้ WHERE เชื่อม 2 เงื่อนไขด้วย AND",
        "โครงสร้าง: SELECT * FROM sightings WHERE district = 'สาทร' AND shirt_color = 'ดำ'",
        "เฉลย: SELECT * FROM sightings WHERE district = 'สาทร' AND shirt_color = 'ดำ'\n→ คำตอบคือ สมหมาย สายลับ"
      ]
    });
  }

  // Case 10: WHERE ... AND ... AND ... (3 conditions) — 100 rows
  {
    const rng = createRng(302);
    const names = generateUniqueNames(rng, 99, ["ธีระ มือไว"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      let shirt = pick(rng, ["ดำ", "ขาว", "น้ำเงิน", "เทา"]);
      let glasses = pick(rng, ["ใช่", "ไม่"]);
      let h = randInt(rng, 160, 188);
      // Create lots of near-miss decoys matching 2 of 3 clues, never all 3!
      if (shirt === "ดำ" && glasses === "ใช่" && h >= 178) {
        if (i % 3 === 0) shirt = "เทา";
        else if (i % 3 === 1) glasses = "ไม่";
        else h = randInt(rng, 162, 176);
      }
      rows.push([i + 1, names[i], shirt, glasses, h]);
    }
    rows.push([100, "ธีระ มือไว", "ดำ", "ใช่", 181]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 10, chapter: 3, code: "CASE-010",
      title: "คดีลักขโมยไมค์ห้องแถลงข่าว",
      concept: "AND (3 เงื่อนไข)", difficulty: "ง่าย",
      lesson: {
        summary: "เราสามารถต่อ <b>AND</b> กี่เงื่อนไขก็ได้ เพื่อบีบวงผู้ต้องสงสัยจาก 100 คนให้เหลือคนเดียว!",
        syntax: "SELECT * FROM ตาราง WHERE เงื่อนไข1 AND เงื่อนไข2 AND เงื่อนไข3",
        points: [
          "ผสมทั้งเงื่อนไขข้อความ (<code>'...'</code>) และตัวเลข (<code>&gt;=</code>) ในคำสั่งเดียวกันได้"
        ],
        example: "SELECT * FROM visitors WHERE shirt_color = 'ดำ' AND glasses = 'ใช่' AND height_cm >= 178"
      },
      briefing: "ไมโครโฟนทองคำในห้องแถลงข่าวหายไป! มีผู้เข้างานในตาราง <code>visitors</code> ถึง <b>100 คน</b> (และมีตัวหลอกที่ตรง 2 ข้อเต็มไปหมด!) กล้องจับภาพคนร้ายได้ว่าใส่ <b>เสื้อสีดำ</b>, <b>สวมแว่นตา</b> (<code>glasses = 'ใช่'</code>) และ <b>สูงตั้งแต่ 178 ซม. ขึ้นไป</b>",
      clues: [
        "<code>shirt_color = 'ดำ'</code>",
        "<code>glasses = 'ใช่'</code>",
        "<code>height_cm >= 178</code>"
      ],
      question: "ใครคือหัวขโมยไมโครโฟนทองคำ?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "ธีระ มือไว",
      setupSql: `CREATE TABLE visitors (id INTEGER PRIMARY KEY, name TEXT, shirt_color TEXT, glasses TEXT, height_cm INTEGER);\n` + buildInserts("visitors", shuffled),
      hints: [
        "แนวคิด: ใช้ WHERE เชื่อมทั้ง 3 เงื่อนไขด้วย AND",
        "โครงสร้าง: SELECT * FROM visitors WHERE shirt_color = 'ดำ' AND glasses = 'ใช่' AND height_cm >= 178",
        "เฉลย: SELECT * FROM visitors WHERE shirt_color = 'ดำ' AND glasses = 'ใช่' AND height_cm >= 178\n→ คำตอบคือ ธีระ มือไว"
      ]
    });
  }

  // Case 11: AND (4 conditions drill) — 110 rows
  {
    const rng = createRng(303);
    const names = generateUniqueNames(rng, 109, ["เจ๊หงส์ เงินด่วน"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      let bank = pick(rng, ["กสิกร", "ไทยพาณิชย์", "กรุงไทย", "กรุงเทพ"]);
      let dist = pick(rng, DISTRICTS);
      let amt = randInt(rng, 10000, 120000);
      let hr = randInt(rng, 8, 23);
      if (bank === "กรุงไทย" && dist === "ห้วยขวาง" && amt >= 80000 && hr >= 22) {
        hr = randInt(rng, 9, 20);
      }
      rows.push([i + 1, names[i], bank, dist, amt, hr]);
    }
    rows.push([110, "เจ๊หงส์ เงินด่วน", "กรุงไทย", "ห้วยขวาง", 95000, 23]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 11, chapter: 3, code: "CASE-011",
      title: "คดีกดเงินตู้ ATM ปริศนายามวิกาล",
      concept: "AND (4 เงื่อนไข • ฝึกซ้ำ)", difficulty: "ปานกลาง",
      lesson: {
        summary: "ฝึกบีบข้อมูล <b>110 รายการ</b> ด้วย <b>AND 4 เงื่อนไข</b> ต่อเนื่องให้แม่นยำ!",
        syntax: "SELECT * FROM atm_logs WHERE เงื่อนไข1 AND เงื่อนไข2 AND เงื่อนไข3 AND เงื่อนไข4",
        points: [
          "ถ้าคำสั่งยาว สามารถกด Enter ขึ้นบรรทัดใหม่หลังแต่ละ <code>AND</code> ได้ SQL จะอ่านง่ายขึ้นมาก!"
        ],
        example: "SELECT * FROM atm_logs\nWHERE bank = 'กรุงไทย'\n  AND district = 'ห้วยขวาง'"
      },
      briefing: "บัญชีม้าถูกถอนเงินสดออกจากตู้ ATM! ตาราง <code>atm_logs</code> มีประวัติกดเงิน <b>110 รายการ</b> จงหาผู้ถอนเงินที่ตรงครบทั้ง 4 ข้อ: ธนาคาร <code>'กรุงไทย'</code>, เขต <code>'ห้วยขวาง'</code>, ยอดเงิน <code>amount >= 80000</code>, และเวลากดตั้งแต่ 4 ทุ่มขึ้นไป (<code>hour >= 22</code>)",
      clues: [
        "<code>bank = 'กรุงไทย'</code> และ <code>district = 'ห้วยขวาง'</code>",
        "<code>amount >= 80000</code> และ <code>hour >= 22</code>"
      ],
      question: "ใครคือเจ้าของบัญชีที่กดเงินรายการนี้?",
      answerPlaceholder: "พิมพ์ชื่อผู้ถอนเงิน",
      expectedAnswer: "เจ๊หงส์ เงินด่วน",
      setupSql: `CREATE TABLE atm_logs (id INTEGER PRIMARY KEY, account_name TEXT, bank TEXT, district TEXT, amount INTEGER, hour INTEGER);\n` + buildInserts("atm_logs", shuffled),
      hints: [
        "แนวคิด: เชื่อมเงื่อนไขทั้ง 4 ข้อด้วย AND ในตาราง atm_logs",
        "โครงสร้าง: SELECT * FROM atm_logs WHERE bank = 'กรุงไทย' AND district = 'ห้วยขวาง' AND amount >= 80000 AND hour >= 22",
        "เฉลย: SELECT * FROM atm_logs WHERE bank = 'กรุงไทย' AND district = 'ห้วยขวาง' AND amount >= 80000 AND hour >= 22\n→ คำตอบคือ เจ๊หงส์ เงินด่วน"
      ]
    });
  }

  // Case 12: OR basic — 85 rows
  {
    const rng = createRng(304);
    const names = generateUniqueNames(rng, 84, ["นายเปรม พาสปอร์ตปลอม"]);
    const countries = ["ไทย", "ญี่ปุ่น", "สิงคโปร์", "เกาหลีใต้", "ฝรั่งเศส", "อังกฤษ", "เยอรมนี"];
    const rows = names.map((n, i) => [
      i + 1, n, pick(rng, countries), randInt(rng, 1, 20), "ปกติ"
    ]);
    rows.push([85, "นายเปรม พาสปอร์ตปลอม", "โซโคเวีย", 12, "ปกติ"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 12, chapter: 3, code: "CASE-012",
      title: "คดีพาสปอร์ตประเทศปริศนา",
      concept: "WHERE ... OR ...", difficulty: "ง่าย",
      lesson: {
        summary: "ใช้ <b>OR</b> เมื่อต้องการดึงข้อมูลที่ตรง <b>เงื่อนไขใดเงื่อนไขหนึ่ง</b> ก็ได้ (แค่ข้อเดียวเป็นจริงก็ติดมาเลย)",
        syntax: "SELECT * FROM ชื่อตาราง WHERE เงื่อนไข1 OR เงื่อนไข2",
        points: [
          "<code>country = 'โซโคเวีย' OR country = 'แอตแลนติส'</code> จะดึงคนที่มีสัญชาติใดสัญชาติหนึ่งในสองนี้"
        ],
        example: "SELECT * FROM passengers WHERE country = 'โซโคเวีย' OR country = 'แอตแลนติส'"
      },
      briefing: "ตม. แจ้งว่ามีผู้โดยสารในตาราง <code>passengers</code> (85 คน) ใช้พาสปอร์ตปลอมจากประเทศที่ไม่มีอยู่จริง คือ <code>'โซโคเวีย'</code> หรือ <code>'แอตแลนติส'</code> จงใช้คำสั่ง <code>OR</code> ค้นหาตัวผู้โดยสารคนนี้",
      clues: [
        "กรองด้วย <code>country = 'โซโคเวีย' OR country = 'แอตแลนติส'</code>"
      ],
      question: "ใครคือผู้โดยสารที่ใช้พาสปอร์ตปลอม?",
      answerPlaceholder: "พิมพ์ชื่อผู้โดยสาร",
      expectedAnswer: "นายเปรม พาสปอร์ตปลอม",
      setupSql: `CREATE TABLE passengers (id INTEGER PRIMARY KEY, name TEXT, country TEXT, gate INTEGER, status TEXT);\n` + buildInserts("passengers", shuffled),
      hints: [
        "แนวคิด: ใช้ OR เช็คว่า country เป็น 'โซโคเวีย' หรือ 'แอตแลนติส'",
        "โครงสร้าง: SELECT * FROM passengers WHERE country = 'โซโคเวีย' OR country = 'แอตแลนติส'",
        "เฉลย: SELECT * FROM passengers WHERE country = 'โซโคเวีย' OR country = 'แอตแลนติส'\n→ คำตอบคือ นายเปรม พาสปอร์ตปลอม"
      ]
    });
  }

  // Case 13: AND + OR with parentheses — 95 rows
  {
    const rng = createRng(305);
    const names = generateUniqueNames(rng, 94, ["วิคเตอร์ เงาจันทร์"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      const zone = i < 35 ? "VIP" : "ทั่วไป";
      const isStaff = (zone === "VIP" && i % 3 === 0) ? "ใช่" : "ไม่";
      let hasInvite = "ใช่";
      let hasBug = "ไม่";
      // Decoys: staff in VIP without invite, OR non-VIP with bug/no invite
      if (isStaff === "ใช่") hasInvite = "ไม่";
      if (zone === "ทั่วไป" && i % 4 === 0) { hasInvite = "ไม่"; hasBug = "ใช่"; }
      rows.push([i + 1, names[i], zone, isStaff, hasInvite, hasBug]);
    }
    rows.push([95, "วิคเตอร์ เงาจันทร์", "VIP", "ไม่", "ใช่", "ใช่"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 13, chapter: 3, code: "CASE-013",
      title: "คดีสายลับปลอมตัวเข้างานเลี้ยง VIP",
      concept: "AND + OR + วงเล็บ ()", difficulty: "ปานกลาง",
      lesson: {
        summary: "เมื่อใช้ <b>AND ร่วมกับ OR</b> ต้องใส่วงเล็บ <code>( )</code> ครอบเงื่อนไข OR เสมอ! เพราะ SQL จะทำ AND ก่อน OR ถ้าไม่ใส่วงเล็บผลลัพธ์จะเพี้ยนทันที",
        syntax: "SELECT * FROM ตาราง WHERE เงื่อนไขA AND เงื่อนไขB AND (เงื่อนไขC OR เงื่อนไขD)",
        points: [
          "ตัวอย่าง: <code>zone = 'VIP' AND is_staff = 'ไม่' AND (has_invite = 'ไม่' OR has_bug = 'ใช่')</code>"
        ],
        example: "SELECT * FROM guests WHERE zone = 'VIP' AND is_staff = 'ไม่' AND (has_invite = 'ไม่' OR has_bug = 'ใช่')"
      },
      briefing: "สายลับแฝงตัวเข้ามาในงานเลี้ยงที่มีแขก <b>95 คน</b> ในตาราง <code>guests</code>! สายข่าวรายงานว่าคนร้ายอยู่ในโซน <code>'VIP'</code>, <b>ไม่ใช่พนักงาน</b> (<code>is_staff = 'ไม่'</code>) และมีพิรุธอย่างใดอย่างหนึ่งคือ <b>ไม่มีบัตรเชิญ</b> (<code>has_invite = 'ไม่'</code>) หรือ <b>พกเครื่องดักฟัง</b> (<code>has_bug = 'ใช่'</code>)",
      clues: [
        "<code>zone = 'VIP' AND is_staff = 'ไม่'</code>",
        "เชื่อมด้วย <code>AND (has_invite = 'ไม่' OR has_bug = 'ใช่')</code>"
      ],
      question: "ใครคือสายลับในงานเลี้ยง VIP?",
      answerPlaceholder: "พิมพ์ชื่อสายลับ",
      expectedAnswer: "วิคเตอร์ เงาจันทร์",
      setupSql: `CREATE TABLE guests (id INTEGER PRIMARY KEY, name TEXT, zone TEXT, is_staff TEXT, has_invite TEXT, has_bug TEXT);\n` + buildInserts("guests", shuffled),
      hints: [
        "แนวคิด: ใส่วงเล็บครอบ (has_invite = 'ไม่' OR has_bug = 'ใช่') แล้วเชื่อมด้วย AND",
        "โครงสร้าง: SELECT * FROM guests WHERE zone = 'VIP' AND is_staff = 'ไม่' AND (has_invite = 'ไม่' OR has_bug = 'ใช่')",
        "เฉลย: SELECT * FROM guests WHERE zone = 'VIP' AND is_staff = 'ไม่' AND (has_invite = 'ไม่' OR has_bug = 'ใช่')\n→ สายลับคือ วิคเตอร์ เงาจันทร์"
      ]
    });
  }

  // ---------- บทที่ 4: LIKE / BETWEEN / IN (6 คดี, 90-120 แถว — ฝึก LIKE จุใจ 3 คดี!) ----------
  // Case 14: LIKE prefix 'xxx%' (1) — 95 rows
  {
    const rng = createRng(401);
    const names = generateUniqueNames(rng, 94, ["บอส สายซิ่ง"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      let prefix = pick(rng, ["1กก", "2ขข", "3คค", "4งง", "5จจ", "7ชช", "9ธธ"]);
      if (i % 9 === 0) prefix = "8กก"; // Decoys starting with 8กก but different ending!
      let num = randInt(rng, 1000, 9999);
      if (prefix === "8กก" && num % 10 === 7) num += 1;
      rows.push([`${prefix}-${num}`, names[i], pick(rng, CAR_BRANDS), pick(rng, COLORS)]);
    }
    rows.push(["8กก-9987", "บอส สายซิ่ง", "Mazda", "แดง"]);
    const shuffled = shuffle(rng, rows);
    cases.push({
      id: 14, chapter: 4, code: "CASE-014",
      title: "คดีทะเบียนรถชนแล้วหนี (LIKE ขั้นที่ 1)",
      concept: "LIKE 'ขึ้นต้น%ลงท้าย'", difficulty: "ง่าย",
      lesson: {
        summary: "เมื่อพยานจำข้อความได้ <b>แค่บางส่วน</b> ให้ใช้ <b>LIKE</b> คู่กับ <code>%</code> ซึ่งแทนตัวอักษรอะไรก็ได้กี่ตัวก็ได้",
        syntax: "SELECT * FROM ชื่อตาราง WHERE คอลัมน์ LIKE '8กก%7'",
        points: [
          "<code>'8กก%'</code> = ขึ้นต้นด้วย 8กก",
          "<code>'%7'</code> = ลงท้ายด้วย 7",
          "<code>'8กก%7'</code> = ขึ้นต้นด้วย 8กก <b>และ</b> ลงท้ายด้วย 7!"
        ],
        example: "SELECT * FROM cars WHERE plate LIKE '8กก%7'"
      },
      briefing: "เกิดเหตุรถซิ่งชนแผงทุเรียนแล้วหนี! ในตาราง <code>cars</code> มีรถอยู่ <b>95 คัน</b> พยานจำป้ายทะเบียนได้ไม่หมด รู้แค่ว่า <b>ขึ้นต้นด้วย <code>8กก</code></b> และ <b>ลงท้ายด้วยเลข <code>7</code></b>",
      clues: [
        "ใช้ <code>WHERE plate LIKE '8กก%7'</code> ในตาราง <code>cars</code>"
      ],
      question: "ใครคือคนขับรถทะเบียน 8กก...7?",
      answerPlaceholder: "พิมพ์ชื่อคนขับ (driver_name)",
      expectedAnswer: "บอส สายซิ่ง",
      setupSql: `CREATE TABLE cars (plate TEXT PRIMARY KEY, driver_name TEXT, brand TEXT, color TEXT);\n` + buildInserts("cars", shuffled),
      hints: [
        "แนวคิด: ใช้ LIKE กับแพทเทิร์น '8กก%7' บนคอลัมน์ plate",
        "โครงสร้าง: SELECT * FROM cars WHERE plate LIKE '8กก%7'",
        "เฉลย: SELECT * FROM cars WHERE plate LIKE '8กก%7'\n→ คนขับคือ บอส สายซิ่ง (ทะเบียน 8กก-9987)"
      ]
    });
  }

  // Case 15: LIKE contains '%คำ%' (2) — 100 rows (drill!)
  {
    const rng = createRng(402);
    const names = generateUniqueNames(rng, 99, ["แฮกเกอร์ ชาโดว์"]);
    const domains = ["gmail.com", "hotmail.com", "outlook.com", "bangkok.go.th", "mail.co.th"];
    const rows = names.map((n, i) => [
      i + 1, n, `user_${100 + i}@${pick(rng, domains)}`, pick(rng, DISTRICTS)
    ]);
    rows.push([100, "แฮกเกอร์ ชาโดว์", "dark_phantom_99@protonmail.ch", "บางรัก"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 15, chapter: 4, code: "CASE-015",
      title: "คดีอีเมลข่มขู่เรียกค่าไถ่ (LIKE ขั้นที่ 2)",
      concept: "LIKE '%คำกลาง%' (ฝึกซ้ำ)", difficulty: "ง่าย",
      lesson: {
        summary: "ฝึก <b>LIKE</b> อีกรอบ! ถ้าต้องการหาคำที่อยู่ <b>ตรงไหนก็ได้ในข้อความ</b> ให้ครอบด้วย <code>%</code> ทั้งหน้าและหลัง เช่น <code>'%phantom%'</code>",
        syntax: "SELECT * FROM users WHERE email LIKE '%คำที่หา%'",
        points: [
          "<code>LIKE '%phantom%'</code> = มีคำว่า phantom อยู่ที่ใดก็ได้ในคอลัมน์นั้น",
          "ใน SQLite คำสั่ง <code>LIKE</code> ไม่สนใจตัวพิมพ์เล็ก/ใหญ่สำหรับภาษาอังกฤษ"
        ],
        example: "SELECT * FROM accounts WHERE email LIKE '%phantom%'"
      },
      briefing: "มีคนส่งอีเมลเรียกค่าไถ่โรงพยาบาล! ฝ่ายไซเบอร์ดึงรายชื่ออีเมลต้องสงสัยมา <b>100 บัญชี</b> ในตาราง <code>accounts</code> พบเบาะแสว่าในอีเมลคนร้ายมีคำว่า <b><code>phantom</code></b> ผสมอยู่",
      clues: [
        "ค้นหาอีเมลที่มีคำว่า <code>phantom</code> ด้วย <code>WHERE email LIKE '%phantom%'</code>"
      ],
      question: "ใครคือเจ้าของบัญชีอีเมลที่มีคำว่า phantom?",
      answerPlaceholder: "พิมพ์ชื่อเจ้าของบัญชี",
      expectedAnswer: "แฮกเกอร์ ชาโดว์",
      setupSql: `CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner_name TEXT, email TEXT, district TEXT);\n` + buildInserts("accounts", shuffled),
      hints: [
        "แนวคิด: ใช้ LIKE '%phantom%' บนคอลัมน์ email",
        "โครงสร้าง: SELECT * FROM accounts WHERE email LIKE '%phantom%'",
        "เฉลย: SELECT * FROM accounts WHERE email LIKE '%phantom%'\n→ คำตอบคือ แฮกเกอร์ ชาโดว์"
      ]
    });
  }

  // Case 16: Double LIKE + AND (3) — 110 rows (drill!)
  {
    const rng = createRng(403);
    const names = generateUniqueNames(rng, 109, ["เสี่ยเก่ง รัชดา"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      let phone = `08${randInt(rng, 1, 9)}-${randInt(rng, 100, 999)}-${randInt(rng, 1000, 9999)}`;
      let msg = pick(rng, [
        "พรุ่งนี้เจอกันที่ร้านกาแฟนะ", "ส่งของให้ลูกค้าเรียบร้อยแล้ว", "อย่าลืมโอนค่าเช่าบ้าน",
        "นัดประชุมเรื่องโปรเจกต์ใหม่", "คืนนี้ไปกินข้าวแถวท่าเรือกัน", "สินค้าล็อตใหม่มาถึงโกดังแล้ว"
      ]);
      // Ensure no decoy matches BOTH phone ending 999 AND msg containing ท่าเรือ + คืนนี้
      if (phone.endsWith("999")) phone = phone.slice(0, -1) + "1";
      if (i % 11 === 0) phone = `089-${randInt(rng, 100, 999)}-8999`; // decoy with 999 ending, harmless msg
      if (phone.endsWith("999") && msg.includes("ท่าเรือ")) msg = "ส่งเอกสารแล้วครับ";
      rows.push([i + 1, names[i], phone, msg]);
    }
    rows.push([110, "เสี่ยเก่ง รัชดา", "089-456-7999", "เตรียมเรือไว้ที่ท่าเรือคลองเตยตอนเที่ยงคืน"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 16, chapter: 4, code: "CASE-016",
      title: "คดีดักฟังข้อความลักลอบขนของ (LIKE ขั้นที่ 3)",
      concept: "LIKE + AND (ฝึกซ้ำ)", difficulty: "ปานกลาง",
      lesson: {
        summary: "ด่านฝึก <b>LIKE</b> ระดับใช้งานจริง! รวม <b>LIKE 2 เงื่อนไขด้วย AND</b> เพื่อกรองข้อความดักฟัง 110 ข้อความให้เหลือผู้บงการคนเดียว",
        syntax: "SELECT * FROM sms_logs WHERE phone LIKE '%999' AND message LIKE '%ท่าเรือ%'",
        points: [
          "สังเกตว่ามีหลายคนที่เบอร์ลงท้าย 999 และหลายคนพูดถึงท่าเรือ แต่มีแค่ <b>คนเดียว</b> ที่ตรงทั้งสองอย่าง!"
        ],
        example: "SELECT * FROM sms_logs WHERE phone LIKE '%999' AND message LIKE '%ท่าเรือ%'"
      },
      briefing: "ชุดสืบสวนดักจับข้อความ SMS ได้ <b>110 ข้อความ</b> ในตาราง <code>sms_logs</code> สายลับแจ้งว่าหัวหน้าแก๊งใช้เบอร์โทรที่ <b>ลงท้ายด้วย <code>999</code></b> และในข้อความมีคำว่า <b><code>ท่าเรือ</code></b> อยู่ด้วย",
      clues: [
        "<code>phone LIKE '%999'</code>",
        "<code>AND message LIKE '%ท่าเรือ%'</code>"
      ],
      question: "ใครคือผู้ส่งข้อความนัดหมายลักลอบขนของ?",
      answerPlaceholder: "พิมพ์ชื่อผู้ส่ง (sender)",
      expectedAnswer: "เสี่ยเก่ง รัชดา",
      setupSql: `CREATE TABLE sms_logs (id INTEGER PRIMARY KEY, sender TEXT, phone TEXT, message TEXT);\n` + buildInserts("sms_logs", shuffled),
      hints: [
        "แนวคิด: ใช้ LIKE สองเงื่อนไขเชื่อมด้วย AND บนคอลัมน์ phone และ message",
        "โครงสร้าง: SELECT * FROM sms_logs WHERE phone LIKE '%999' AND message LIKE '%ท่าเรือ%'",
        "เฉลย: SELECT * FROM sms_logs WHERE phone LIKE '%999' AND message LIKE '%ท่าเรือ%'\n→ คำตอบคือ เสี่ยเก่ง รัชดา"
      ]
    });
  }

  // Case 17: BETWEEN (1) — 95 rows
  {
    const rng = createRng(404);
    const names = generateUniqueNames(rng, 94, ["อาร์ต มือมืด"]);
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      let t = randInt(rng, 700, 2359);
      let floor = randInt(rng, 1, 8);
      if (t >= 2215 && t <= 2245 && floor === 7) floor = 3;
      rows.push([i + 1, names[i], floor, t]);
    }
    rows.push([95, "อาร์ต มือมืด", 7, 2232]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 17, chapter: 4, code: "CASE-017",
      title: "คดีลิฟต์ชั้น 7 ยามวิกาล",
      concept: "BETWEEN ... AND ...", difficulty: "ปานกลาง",
      lesson: {
        summary: "ใช้ <b>BETWEEN ค่าต่ำสุด AND ค่าสูงสุด</b> เพื่อกรองช่วงตัวเลขหรือช่วงเวลา (รวมทั้งค่าเริ่มต้นและค่าสิ้นสุด)",
        syntax: "SELECT * FROM ตาราง WHERE คอลัมน์ BETWEEN 2215 AND 2245",
        points: [
          "<code>entry_time BETWEEN 2215 AND 2245</code> สั้นและอ่านง่ายกว่า <code>>= 2215 AND <= 2245</code>"
        ],
        example: "SELECT * FROM elevator_logs WHERE entry_time BETWEEN 2215 AND 2245 AND floor = 7"
      },
      briefing: "ตู้เซฟบน <b>ชั้น 7</b> ถูกงัดช่วงเวลา <b>2215 ถึง 2245</b>! ในตาราง <code>elevator_logs</code> มีบันทึกการขึ้นลิฟต์ <b>95 รายการ</b> จงใช้ <code>BETWEEN</code> ร่วมกับ <code>floor = 7</code> หาตัวคนร้าย",
      clues: [
        "<code>entry_time BETWEEN 2215 AND 2245</code> และ <code>floor = 7</code>"
      ],
      question: "ใครคือคนที่ขึ้นลิฟต์ไปชั้น 7 ช่วง 2215-2245?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "อาร์ต มือมืด",
      setupSql: `CREATE TABLE elevator_logs (id INTEGER PRIMARY KEY, name TEXT, floor INTEGER, entry_time INTEGER);\n` + buildInserts("elevator_logs", shuffled),
      hints: [
        "แนวคิด: ใช้ BETWEEN 2215 AND 2245 ร่วมกับ AND floor = 7",
        "โครงสร้าง: SELECT * FROM elevator_logs WHERE entry_time BETWEEN 2215 AND 2245 AND floor = 7",
        "เฉลย: SELECT * FROM elevator_logs WHERE entry_time BETWEEN 2215 AND 2245 AND floor = 7\n→ คำตอบคือ อาร์ต มือมืด"
      ]
    });
  }

  // Case 18: IN (...) — 100 rows
  {
    const rng = createRng(405);
    const names = generateUniqueNames(rng, 99, ["ช่างเปี๊ยก วงจร"]);
    const roles = ["สายตรวจ", "สืบสวน", "จราจร", "ปราบปราม", "ประชาสัมพันธ์", "บัญชี"];
    const targetRoles = ["ไอที", "ช่างไฟ", "ภารโรง"];
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      const role = (i % 7 === 0) ? pick(rng, targetRoles) : pick(rng, roles);
      let time = randInt(rng, 800, 2100);
      if (!targetRoles.includes(role) && i % 5 === 0) time = randInt(rng, 2200, 2345);
      rows.push([i + 1, names[i], role, time]);
    }
    rows.push([100, "ช่างเปี๊ยก วงจร", "ช่างไฟ", 2255]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 18, chapter: 4, code: "CASE-018",
      title: "คดีตัดไฟห้องเก็บหลักฐาน",
      concept: "IN (...) + BETWEEN", difficulty: "ปานกลาง",
      lesson: {
        summary: "ใช้ <b>IN ('ค่า1', 'ค่า2', 'ค่า3')</b> เพื่อเช็คว่าค่าตรงกับตัวเลือกใดตัวเลือกหนึ่งในรายการ (สั้นกว่าเขียน <code>OR</code> หลายๆ รอบ!)",
        syntax: "SELECT * FROM ตาราง WHERE role IN ('ไอที', 'ช่างไฟ', 'ภารโรง')",
        points: [
          "ใช้คู่กับ <code>BETWEEN</code> ได้อย่างลงตัวมาก!"
        ],
        example: "SELECT * FROM door_logs WHERE role IN ('ไอที', 'ช่างไฟ', 'ภารโรง') AND entry_time BETWEEN 2200 AND 2350"
      },
      briefing: "ไฟห้องเก็บหลักฐานถูกตัดช่วง <b>2200 ถึง 2350</b>! ตำรวจมีข้อมูลเข้าออก <b>100 รายการ</b> ในตาราง <code>door_logs</code> ผู้ต้องสงสัยต้องมีตำแหน่งอยู่ในกลุ่ม <b><code>'ไอที'</code>, <code>'ช่างไฟ'</code>, หรือ <code>'ภารโรง'</code></b> เท่านั้น",
      clues: [
        "<code>role IN ('ไอที', 'ช่างไฟ', 'ภารโรง')</code>",
        "<code>AND entry_time BETWEEN 2200 AND 2350</code>"
      ],
      question: "ใครคือคนที่ตัดไฟห้องเก็บหลักฐาน?",
      answerPlaceholder: "พิมพ์ชื่อ-นามสกุลผู้ต้องสงสัย",
      expectedAnswer: "ช่างเปี๊ยก วงจร",
      setupSql: `CREATE TABLE door_logs (id INTEGER PRIMARY KEY, name TEXT, role TEXT, entry_time INTEGER);\n` + buildInserts("door_logs", shuffled),
      hints: [
        "แนวคิด: ใช้ IN กรองกลุ่มตำแหน่ง และ BETWEEN กรองช่วงเวลา 2200 ถึง 2350",
        "โครงสร้าง: SELECT * FROM door_logs WHERE role IN ('ไอที', 'ช่างไฟ', 'ภารโรง') AND entry_time BETWEEN 2200 AND 2350",
        "เฉลย: SELECT * FROM door_logs WHERE role IN ('ไอที', 'ช่างไฟ', 'ภารโรง') AND entry_time BETWEEN 2200 AND 2350\n→ คำตอบคือ ช่างเปี๊ยก วงจร"
      ]
    });
  }

  // Case 19: NOT IN + LIKE combo — 105 rows
  {
    const rng = createRng(406);
    const names = generateUniqueNames(rng, 104, ["นพ.วสันต์ ยาพิษ"]);
    const allowedDepts = ["ฉุกเฉิน", "ศัลยกรรม", "อายุรกรรม", "เภสัชกรรม"];
    const rows = [];
    for (let i = 0; i < names.length; i++) {
      const dept = (i % 8 === 0) ? pick(rng, ["ทันตกรรม", "กายภาพ", "จิตเวช"]) : pick(rng, allowedDepts);
      let item = pick(rng, ["ยาแก้ปวด", "น้ำเกลือ", "ผ้าพันแผล", "วิตามิน", "ยาชาเฉพาะที่"]);
      if (allowedDepts.includes(dept) && i % 4 === 0) item = "สารเคมีโพแทสเซียมเข้มข้น";
      rows.push([i + 1, names[i], dept, item]);
    }
    rows.push([105, "นพ.วสันต์ ยาพิษ", "จิตเวช", "สารเคมีโพแทสเซียมเข้มข้น"]);
    const shuffled = shuffle(rng, rows).map((r, idx) => [idx + 1, ...r.slice(1)]);
    cases.push({
      id: 19, chapter: 4, code: "CASE-019",
      title: "คดีเบิกสารเคมีอันตรายข้ามแผนก",
      concept: "NOT IN + LIKE (ฝึกซ้ำ)", difficulty: "ปานกลาง",
      lesson: {
        summary: "<b>NOT IN (...)</b> คือตรงข้ามกับ <code>IN</code> — ใช้คัดออกทุกค่าที่อยู่ในรายการ เพื่อหาคนที่ <b>ไม่ได้อยู่ในกลุ่มที่ได้รับอนุญาต</b>",
        syntax: "SELECT * FROM ตาราง WHERE department NOT IN ('A', 'B') AND item LIKE '%สารเคมี%'",
        points: [
          "เป็นการรวมทักษะ <code>NOT IN</code> + <code>LIKE</code> ที่ใช้บ่อยมากในการตรวจจับความผิดปกติ!"
        ],
        example: "SELECT * FROM med_logs WHERE department NOT IN ('ฉุกเฉิน', 'ศัลยกรรม', 'อายุรกรรม', 'เภสัชกรรม') AND item LIKE '%สารเคมี%'"
      },
      briefing: "ในโรงพยาบาลมีบันทึกการเบิกยา <b>105 รายการ</b> ในตาราง <code>med_logs</code> เฉพาะแผนก <code>'ฉุกเฉิน'</code>, <code>'ศัลยกรรม'</code>, <code>'อายุรกรรม'</code>, และ <code>'เภสัชกรรม'</code> เท่านั้นที่มีสิทธิ์เบิกสิ่งของที่มีคำว่า <b><code>สารเคมี</code></b> จงหาว่าใครที่อยู่นอก 4 แผนกนี้แต่กลับเบิกสารเคมีออกไป!",
      clues: [
        "<code>department NOT IN ('ฉุกเฉิน', 'ศัลยกรรม', 'อายุรกรรม', 'เภสัชกรรม')</code>",
        "<code>AND item LIKE '%สารเคมี%'</code>"
      ],
      question: "ใครคือคนที่เบิกสารเคมีโดยไม่มีสิทธิ์?",
      answerPlaceholder: "พิมพ์ชื่อผู้เบิก",
      expectedAnswer: "นพ.วสันต์ ยาพิษ",
      setupSql: `CREATE TABLE med_logs (id INTEGER PRIMARY KEY, doctor_name TEXT, department TEXT, item TEXT);\n` + buildInserts("med_logs", shuffled),
      hints: [
        "แนวคิด: ใช้ NOT IN ตัด 4 แผนกที่ได้รับอนุญาตออก แล้วกรอง item ด้วย LIKE '%สารเคมี%'",
        "โครงสร้าง: SELECT * FROM med_logs WHERE department NOT IN ('ฉุกเฉิน', 'ศัลยกรรม', 'อายุรกรรม', 'เภสัชกรรม') AND item LIKE '%สารเคมี%'",
        "เฉลย: SELECT * FROM med_logs WHERE department NOT IN ('ฉุกเฉิน', 'ศัลยกรรม', 'อายุรกรรม', 'เภสัชกรรม') AND item LIKE '%สารเคมี%'\n→ คำตอบคือ นพ.วสันต์ ยาพิษ"
      ]
    });
  }

  return cases;
}
