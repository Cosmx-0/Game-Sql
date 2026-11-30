import { buildPart1Cases } from "./cases-part1.js";
import { buildPart2Cases } from "./cases-part2.js";

export const CHAPTERS = [
  { id: 1, title: "บทที่ 1: ปฐมบท SELECT & FROM", subtitle: "เปิดดูตาราง, เลือกคอลัมน์, AS" },
  { id: 2, title: "บทที่ 2: การกรองข้อมูล WHERE", subtitle: "=, >, <, != บนข้อมูล 75–80 แถว" },
  { id: 3, title: "บทที่ 3: เงื่อนไขหลายชั้น AND / OR", subtitle: "AND 2–4 เงื่อนไข, OR และวงเล็บ ()" },
  { id: 4, title: "บทที่ 4: ค้นหาคำและช่วง LIKE / IN / BETWEEN", subtitle: "ฝึก LIKE 3 คดีเต็ม + BETWEEN + IN / NOT IN" },
  { id: 5, title: "บทที่ 5: จัดเรียงและค่าว่าง ORDER BY / NULL", subtitle: "ORDER BY DESC/ASC, LIMIT, IS NULL" },
  { id: 6, title: "บทที่ 6: นักวิเคราะห์ COUNT / SUM / MAX", subtitle: "คำนวณสรุปผลบนข้อมูล 110–130 แถว" },
  { id: 7, title: "บทที่ 7: จัดกลุ่ม GROUP BY & HAVING", subtitle: "รวมยอดตามกลุ่มและกรองด้วย HAVING" },
  { id: 8, title: "บทที่ 8: เชื่อมตารางระดับโปร JOIN", subtitle: "JOIN, LEFT JOIN + IS NULL, 3-Table JOIN" },
];

export const CASES = [
  ...buildPart1Cases(),
  ...buildPart2Cases(),
];
