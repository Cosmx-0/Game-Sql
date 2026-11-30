// VS Code-style SQL Autocomplete & Thai Smart SQL Error Explainer

export const SQL_KEYWORDS = [
  { label: "SELECT * FROM ...", insert: "SELECT * FROM ", back: 0, kind: "ตัวอย่าง", desc: "ดึงข้อมูลทุกคอลัมน์จากตาราง" },
  { label: "SELECT ... WHERE ...", insert: "SELECT * FROM  WHERE ", back: 7, kind: "ตัวอย่าง", desc: "ดึงข้อมูลพร้อมเงื่อนไขกรอง" },
  { label: "JOIN ... ON ...", insert: "JOIN  ON ", back: 4, kind: "ตัวอย่าง", desc: "เชื่อม 2 ตารางด้วยคอลัมน์รหัสเดียวกัน" },
  { label: "GROUP BY ... HAVING ...", insert: "GROUP BY  HAVING ", back: 8, kind: "ตัวอย่าง", desc: "จัดกลุ่มและกรองผลรวม" },

  { label: "SELECT", insert: "SELECT ", back: 0, kind: "SQL", desc: "เลือกคอลัมน์ที่ต้องการแสดง" },
  { label: "FROM", insert: "FROM ", back: 0, kind: "SQL", desc: "ระบุชื่อตารางที่ต้องการดึงข้อมูล" },
  { label: "WHERE", insert: "WHERE ", back: 0, kind: "SQL", desc: "กรองแถวตามเงื่อนไข (ใส่ครั้งเดียวต่อคำสั่ง)" },
  { label: "AND", insert: "AND ", back: 0, kind: "SQL", desc: "เชื่อมเงื่อนไข (ต้องจริงทั้งคู่)" },
  { label: "OR", insert: "OR ", back: 0, kind: "SQL", desc: "เชื่อมเงื่อนไข (จริงอย่างใดอย่างหนึ่ง)" },
  { label: "NOT", insert: "NOT ", back: 0, kind: "SQL", desc: "ปฏิเสธเงื่อนไข" },
  { label: "JOIN", insert: "JOIN ", back: 0, kind: "SQL", desc: "เชื่อมตาราง (INNER JOIN)" },
  { label: "LEFT JOIN", insert: "LEFT JOIN ", back: 0, kind: "SQL", desc: "เชื่อมตารางโดยเก็บฝั่งซ้ายทั้งหมด" },
  { label: "ON", insert: "ON ", back: 0, kind: "SQL", desc: "ระบุคอลัมน์ที่เชื่อมกันใน JOIN" },
  { label: "GROUP BY", insert: "GROUP BY ", back: 0, kind: "SQL", desc: "จัดกลุ่มแถวเพื่อใช้กับ COUNT/SUM" },
  { label: "HAVING", insert: "HAVING ", back: 0, kind: "SQL", desc: "กรองกลุ่มหลัง GROUP BY" },
  { label: "ORDER BY", insert: "ORDER BY ", back: 0, kind: "SQL", desc: "เรียงลำดับผลลัพธ์ (ASC / DESC)" },
  { label: "DESC", insert: "DESC", back: 0, kind: "SQL", desc: "เรียงจากมากไปน้อย" },
  { label: "ASC", insert: "ASC", back: 0, kind: "SQL", desc: "เรียงจากน้อยไปมาก" },
  { label: "LIMIT", insert: "LIMIT ", back: 0, kind: "SQL", desc: "จำกัดจำนวนแถวผลลัพธ์ เช่น LIMIT 5" },
  { label: "DISTINCT", insert: "DISTINCT ", back: 0, kind: "SQL", desc: "แสดงเฉพาะค่าที่ไม่ซ้ำกัน" },
  { label: "LIKE '%%'", insert: "LIKE '%%'", back: 2, kind: "SQL", desc: "ค้นหาข้อความบางส่วน (% แทนอะไรก็ได้)" },
  { label: "IN ()", insert: "IN ()", back: 1, kind: "SQL", desc: "เช็คว่าค่าตรงกับรายการในวงเล็บ" },
  { label: "BETWEEN", insert: "BETWEEN ", back: 0, kind: "SQL", desc: "เช็คค่าในช่วง เช่น BETWEEN 2200 AND 2330" },
  { label: "IS NULL", insert: "IS NULL", back: 0, kind: "SQL", desc: "เช็คว่าเป็นค่าว่าง (NULL)" },
  { label: "IS NOT NULL", insert: "IS NOT NULL", back: 0, kind: "SQL", desc: "เช็คว่าไม่ใช่ค่าว่าง" },
  { label: "AS", insert: "AS ", back: 0, kind: "SQL", desc: "ตั้งชื่อเล่น (Alias)" },

  { label: "COUNT(*)", insert: "COUNT(*)", back: 0, kind: "ฟังก์ชัน", desc: "นับจำนวนแถวทั้งหมด" },
  { label: "SUM()", insert: "SUM()", back: 1, kind: "ฟังก์ชัน", desc: "หาผลรวมของตัวเลข" },
  { label: "AVG()", insert: "AVG()", back: 1, kind: "ฟังก์ชัน", desc: "หาค่าเฉลี่ย" },
  { label: "MAX()", insert: "MAX()", back: 1, kind: "ฟังก์ชัน", desc: "หาค่าสูงสุด" },
  { label: "MIN()", insert: "MIN()", back: 1, kind: "ฟังก์ชัน", desc: "หาค่าต่ำสุด" },
];

/**
 * Compute ranked autocomplete suggestions based on text, caret position, and live DB schema.
 */
export function getSuggestions(text, caret, schema, forceOpen = false) {
  const before = text.slice(0, caret);
  const match = before.match(/([A-Za-z0-9_.]+)$/);
  const fullToken = match ? match[1] : "";
  const tokenStart = caret - fullToken.length;

  let dotTable = null;
  let prefix = fullToken;
  let replaceStart = tokenStart;

  const dotIdx = fullToken.lastIndexOf(".");
  if (dotIdx >= 0) {
    dotTable = fullToken.slice(0, dotIdx);
    prefix = fullToken.slice(dotIdx + 1);
    replaceStart = tokenStart + dotIdx + 1;
  }

  if (!prefix && !dotTable && !forceOpen) {
    return { items: [], replaceStart, dotTable };
  }

  // Context check: is previous word FROM or JOIN?
  const preText = text.slice(0, tokenStart).trimEnd();
  const prevMatch = preText.match(/([A-Za-z_]+)$/);
  const prevWord = prevMatch ? prevMatch[1].toUpperCase() : "";
  const expectTable = prevWord === "FROM" || prevWord === "JOIN";

  const score = (cand, pref) => {
    if (!pref) return 1;
    const c = cand.toLowerCase();
    const p = pref.toLowerCase();
    if (c.startsWith(p)) return 100;
    const idx = c.indexOf(p);
    if (idx > 0) return 45 - Math.min(idx, 20);
    return 0;
  };

  const results = [];

  if (dotTable) {
    // Match exact table name or simple 1-letter alias (e.g. c. -> citizens)
    let matchedTable = Object.keys(schema).find(t => t.toLowerCase() === dotTable.toLowerCase());
    if (!matchedTable) {
      // Check alias in query: e.g. "FROM citizens c" or "JOIN bank_transfers b"
      const aliasRegex = new RegExp(`(?:FROM|JOIN)\\s+([A-Za-z0-9_]+)\\s+(?:AS\\s+)?${dotTable}\\b`, "i");
      const am = text.match(aliasRegex);
      if (am && schema[am[1]]) matchedTable = am[1];
    }
    if (matchedTable && schema[matchedTable]) {
      for (const col of schema[matchedTable]) {
        const s = score(col, prefix);
        if (s > 0 || !prefix) {
          results.push({
            label: col,
            insert: col,
            back: 0,
            kind: "คอลัมน์",
            desc: `คอลัมน์ในตาราง ${matchedTable}`,
            _score: s + 80
          });
        }
      }
    }
  } else {
    // 1. Tables
    for (const [tName, cols] of Object.entries(schema)) {
      const s = score(tName, prefix);
      if (s > 0 || (forceOpen && !prefix)) {
        results.push({
          label: tName,
          insert: tName,
          back: 0,
          kind: "ตาราง",
          desc: `ตารางในคดีนี้ (${cols.slice(0, 4).join(", ")}${cols.length > 4 ? "..." : ""})`,
          _score: s + (expectTable ? 60 : 18)
        });
      }
    }

    // 2. Columns
    if (!expectTable) {
      const colOwners = {};
      for (const [tName, cols] of Object.entries(schema)) {
        for (const c of cols) {
          if (!colOwners[c]) colOwners[c] = [];
          colOwners[c].push(tName);
        }
      }
      for (const [cName, owners] of Object.entries(colOwners)) {
        const s = score(cName, prefix);
        if (s > 0) {
          results.push({
            label: cName,
            insert: cName,
            back: 0,
            kind: "คอลัมน์",
            desc: `คอลัมน์ของ: ${owners.join(", ")}`,
            _score: s + 15
          });
        }
      }
    }

    // 3. Keywords & Templates
    for (const kw of SQL_KEYWORDS) {
      const s = score(kw.label, prefix);
      if (s > 0 || (forceOpen && !prefix)) {
        const bonus = kw.kind === "ตัวอย่าง" ? 12 : (kw.kind === "SQL" ? 10 : 8);
        results.push({ ...kw, _score: s + bonus });
      }
    }
  }

  results.sort((a, b) => b._score - a._score || a.label.length - b.label.length);
  const top = results.slice(0, 9);

  if (top.length === 1 && top[0].insert.trim().toLowerCase() === prefix.toLowerCase() && !forceOpen) {
    return { items: [], replaceStart, dotTable };
  }

  return { items: top, replaceStart, dotTable };
}

/**
 * Translate raw SQLite errors + catch beginner mistakes in clear, friendly Thai.
 */
export function explainSqlErrorThai(sql, rawError, schema) {
  const err = String(rawError || "");
  const upper = sql.toUpperCase();

  // Catch duplicate WHERE
  const whereCount = (upper.match(/\bWHERE\b/g) || []).length;
  if (whereCount >= 2 && !upper.includes("(SELECT")) {
    return {
      title: "พิมพ์คำสั่ง WHERE ซ้ำเกิน 1 ครั้ง",
      detail: "ใน 1 คำสั่ง SQL ใช้ WHERE ได้เพียงครั้งเดียวครับ หากมีหลายเงื่อนไขให้เชื่อมด้วย AND หรือ OR ต่อเลยโดยไม่ต้องใส่ WHERE ซ้ำ",
      fix: "เช่น: WHERE เงื่อนไข1 AND เงื่อนไข2"
    };
  }

  // Catch missing JOIN between two tables
  const tableNames = Object.keys(schema);
  for (const t1 of tableNames) {
    for (const t2 of tableNames) {
      if (t1 !== t2 && new RegExp(`FROM\\s+${t1}\\s+${t2}\\b`, "i").test(sql)) {
        return {
          title: `เชื่อมตาราง ${t1} กับ ${t2} ผิดวิธี`,
          detail: `ห้ามเขียนชื่อสองตารางเว้นวรรคต่อกันเฉยๆ หลัง FROM ครับ ต้องใช้คำสั่ง JOIN ... ON ... เพื่อเชื่อมตาราง`,
          fix: `เช่น: FROM ${t1} JOIN ${t2} ON ${t1}.คอลัมน์รหัส = ${t2}.คอลัมน์รหัส`
        };
      }
    }
  }

  // No such table
  const mTable = err.match(/no such table:\s*([^\s]+)/i);
  if (mTable) {
    return {
      title: `ไม่พบตารางชื่อ "${mTable[1]}"`,
      detail: `ตารางที่มีอยู่ในคดีนี้คือ: ${tableNames.join(", ")} (ลองคลิกชื่อตารางทางด้านขวาเพื่อแทรกได้ทันที)`,
      fix: `ตรวจสอบการสะกดชื่อตารางหลังคำว่า FROM`
    };
  }

  // No such column
  const mCol = err.match(/no such column:\s*([^\s]+)/i);
  if (mCol) {
    const missing = mCol[1];
    return {
      title: `ไม่พบคอลัมน์ชื่อ "${missing}"`,
      detail: `อาจสะกดชื่อคอลัมน์ผิด หรือลืมใส่เครื่องหมายคำพูด '...' รอบข้อความภาษาไทย/ภาษาอังกฤษ (ถ้า "${missing}" เป็นค่าข้อความ ต้องเขียนเป็น '${missing}')`,
      fix: `ตรวจชื่อคอลัมน์จากแผง "โครงสร้างตาราง" ด้านขวา`
    };
  }

  // Ambiguous column name
  const mAmb = err.match(/ambiguous column name:\s*([^\s]+)/i);
  if (mAmb) {
    return {
      title: `ชื่อคอลัมน์ "${mAmb[1]}" ซ้ำกันในหลายตาราง`,
      detail: `เนื่องจากคุณ JOIN หลายตารางที่มีคอลัมน์ชื่อ "${mAmb[1]}" เหมือนกัน ต้องระบุชื่อตารางนำหน้าด้วยจุด (.)`,
      fix: `เช่น: ${tableNames[0]}.${mAmb[1]}`
    };
  }

  // Unterminated string
  if (/unrecognized token|unterminated/i.test(err)) {
    return {
      title: "ลืมปิดเครื่องหมายคำพูด '...' หรือมีอักขระผิดพลาด",
      detail: "ข้อความใน SQL ต้องมีเครื่องหมายคำพูดเดี่ยวเปิดและปิดครบคู่ เช่น 'ม่วง' หรือ 'VIP'",
      fix: "ตรวจสอบเครื่องหมาย ' ที่เปิดไว้ว่าปิดครบหรือยัง"
    };
  }

  // Near syntax error
  const mNear = err.match(/near "([^"]+)": syntax error/i);
  if (mNear) {
    return {
      title: `ไวยากรณ์ SQL ไม่ถูกต้องใกล้คำว่า "${mNear[1]}"`,
      detail: `ลองเช็กว่าลืมเว้นวรรค, ใส่คอมม่า (,) เกิน, หรือวางลำดับคำสั่งสลับที่หรือเปล่า (ลำดับที่ถูกต้อง: SELECT → FROM → JOIN → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT)`,
      fix: `รายละเอียดจาก SQLite: ${err}`
    };
  }

  return {
    title: "คำสั่ง SQL มีข้อผิดพลาด",
    detail: err,
    fix: "ลองกดปุ่ม 'คำใบ้' หรือกด Ctrl+Space เพื่อดูตัวอย่างคำสั่ง"
  };
}

const HIGHLIGHT_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "JOIN", "INNER", "LEFT", "RIGHT", "OUTER",
  "ON", "USING", "GROUP", "BY", "HAVING", "ORDER", "ASC", "DESC", "LIMIT", "OFFSET",
  "DISTINCT", "AS", "IN", "LIKE", "BETWEEN", "IS", "NULL", "UNION", "ALL", "CASE", "WHEN", "THEN", "ELSE", "END"
]);

const HIGHLIGHT_FUNCTIONS = new Set(["COUNT", "SUM", "AVG", "MAX", "MIN", "COALESCE", "LOWER", "UPPER", "LENGTH"]);

/**
 * Strict ANSI SQL Validator (catches SQLite legacy quirks like double-quoted strings "value", = NULL, etc.)
 */
export function validateStrictSql(sql, schema) {
  const trimmed = sql.trim();
  if (!trimmed) return null;

  // 1. Disallow non-SELECT (read-only detective database)
  const firstWord = trimmed.replace(/^(\/\*[\s\S]*?\*\/|--[^\n]*\n|\s)+/, "").match(/^([A-Za-z]+)/);
  if (firstWord) {
    const fw = firstWord[1].toUpperCase();
    if (["DROP", "DELETE", "UPDATE", "INSERT", "ALTER", "CREATE", "REPLACE", "TRUNCATE"].includes(fw)) {
      return {
        title: `ไม่อนุญาตให้ใช้คำสั่ง ${fw} ในระบบ CopOS`,
        detail: "ฐานข้อมูลคดีของกรมตำรวจเป็นแบบอ่านอย่างเดียว (Read-Only) เพื่อป้องกันการทำลายหลักฐาน กรุณาใช้เฉพาะคำสั่ง SELECT เท่านั้น",
        fix: "เริ่มต้นคำสั่งด้วย SELECT ... FROM ..."
      };
    }
  }

  // Build set of valid identifiers (tables & columns)
  const validIdents = new Set();
  for (const [t, cols] of Object.entries(schema || {})) {
    validIdents.add(t.toLowerCase());
    for (const c of cols) validIdents.add(c.toLowerCase());
  }

  // 2. Catch double-quoted string literals ("...") — SQLite allows them by legacy default, ANSI SQL forbids them!
  // Scan outside single-quoted strings and comments
  let i = 0;
  while (i < sql.length) {
    if (sql[i] === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      continue;
    }
    if (sql[i] === "/" && sql[i + 1] === "*") {
      i += 2;
      while (i < sql.length && !(sql[i] === "*" && sql[i + 1] === "/")) i++;
      i += 2;
      continue;
    }
    if (sql[i] === "'") {
      i++;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") { i += 2; continue; }
        if (sql[i] === "'") { i++; break; }
        i++;
      }
      continue;
    }
    if (sql[i] === '"') {
      const start = i++;
      let content = "";
      while (i < sql.length && sql[i] !== '"') {
        content += sql[i++];
      }
      if (i >= sql.length) {
        return {
          title: 'ลืมปิดเครื่องหมายคำพูดคู่ (")',
          detail: "หากต้องการระบุข้อความ (String) ใน SQL มาตรฐาน ต้องใช้เครื่องหมายคำพูดเดี่ยว ('...') แทน",
          fix: `เปลี่ยนเป็น '${content}'`
        };
      }
      i++; // consume closing "
      if (!validIdents.has(content.toLowerCase())) {
        return {
          title: `ห้ามใช้เครื่องหมายคำพูดคู่ ("${content}") สำหรับค่าข้อความในมาตรฐาน SQL`,
          detail: `ใน SQL มาตรฐาน เครื่องหมายคำพูดคู่ ("...") ใช้สำหรับชื่อตารางหรือชื่อคอลัมน์เท่านั้น (และไม่พบคอลัมน์ชื่อ "${content}") หากต้องการเทียบค่าข้อความ ต้องใช้เครื่องหมายคำพูดเดี่ยว ('...') เสมอ`,
          fix: `เปลี่ยนจาก "${content}" เป็น '${content}'`
        };
      }
      continue;
    }
    i++;
  }

  // 3. Catch = NULL or != NULL or <> NULL (common beginner trap that silently returns 0 rows!)
  const nullEqMatch = sql.match(/(!=|<>|=)\s*NULL\b/i);
  if (nullEqMatch) {
    const isNot = nullEqMatch[1] !== "=";
    return {
      title: `ห้ามใช้ ${nullEqMatch[1]} NULL ในภาษา SQL`,
      detail: `ในมาตรฐาน SQL ค่าว่าง (NULL) ไม่สามารถเปรียบเทียบด้วยเครื่องหมาย = หรือ != ได้ (จะคืนค่าว่างเสมอ) ต้องใช้คำสั่ง IS NULL หรือ IS NOT NULL แทน`,
      fix: isNot ? "เปลี่ยนเป็น IS NOT NULL" : "เปลี่ยนเป็น IS NULL"
    };
  }

  return null;
}

/**
 * Tokenize & syntax-highlight SQL into HTML spans (Keywords, Functions, Tables, Columns, Strings, Numbers, Comments)
 */
export function highlightSql(sql, schema) {
  const tables = new Set(Object.keys(schema || {}).map(t => t.toLowerCase()));
  const cols = new Set();
  for (const list of Object.values(schema || {})) {
    for (const c of list) cols.add(c.toLowerCase());
  }

  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let out = "";
  let i = 0;

  while (i < sql.length) {
    // Line comment --
    if (sql[i] === "-" && sql[i + 1] === "-") {
      let end = sql.indexOf("\n", i);
      if (end === -1) end = sql.length;
      out += `<span class="tok-comment">${esc(sql.slice(i, end))}</span>`;
      i = end;
      continue;
    }
    // Block comment /* ... */
    if (sql[i] === "/" && sql[i + 1] === "*") {
      let end = sql.indexOf("*/", i + 2);
      end = end === -1 ? sql.length : end + 2;
      out += `<span class="tok-comment">${esc(sql.slice(i, end))}</span>`;
      i = end;
      continue;
    }
    // Single-quoted string '...'
    if (sql[i] === "'") {
      let j = i + 1;
      while (j < sql.length) {
        if (sql[j] === "'" && sql[j + 1] === "'") { j += 2; continue; }
        if (sql[j] === "'") { j++; break; }
        j++;
      }
      out += `<span class="tok-string">${esc(sql.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    // Double-quoted token "..." (highlight red-underline if invalid string!)
    if (sql[i] === '"') {
      let j = i + 1;
      while (j < sql.length && sql[j] !== '"') j++;
      if (j < sql.length) j++;
      const inner = sql.slice(i + 1, j - (sql[j - 1] === '"' ? 1 : 0)).toLowerCase();
      const cls = (tables.has(inner) || cols.has(inner)) ? "tok-col" : "tok-invalid";
      out += `<span class="${cls}">${esc(sql.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    // Numbers
    if (/[0-9]/.test(sql[i]) && (i === 0 || !/[A-Za-z_]/.test(sql[i - 1]))) {
      let j = i;
      while (j < sql.length && /[0-9.]/.test(sql[j])) j++;
      out += `<span class="tok-number">${esc(sql.slice(i, j))}</span>`;
      i = j;
      continue;
    }
    // Words (Keywords / Functions / Tables / Columns)
    if (/[A-Za-z_]/.test(sql[i])) {
      let j = i;
      while (j < sql.length && /[A-Za-z0-9_]/.test(sql[j])) j++;
      const word = sql.slice(i, j);
      const upper = word.toUpperCase();
      const lower = word.toLowerCase();
      if (HIGHLIGHT_FUNCTIONS.has(upper) && sql[j] === "(") {
        out += `<span class="tok-func">${esc(word)}</span>`;
      } else if (HIGHLIGHT_KEYWORDS.has(upper)) {
        out += `<span class="tok-kw">${esc(word)}</span>`;
      } else if (tables.has(lower)) {
        out += `<span class="tok-table">${esc(word)}</span>`;
      } else if (cols.has(lower)) {
        out += `<span class="tok-col">${esc(word)}</span>`;
      } else {
        out += esc(word);
      }
      i = j;
      continue;
    }
    // Operators & punctuation
    if (/[=<>!*+,()]/.test(sql[i])) {
      out += `<span class="tok-op">${esc(sql[i])}</span>`;
      i++;
      continue;
    }
    out += esc(sql[i]);
    i++;
  }

  // Trailing newline keeps height synced with textarea when ending with Enter
  if (sql.endsWith("\n")) out += " ";
  return out;
}
