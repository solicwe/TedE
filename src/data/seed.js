// Sample data for the demo. Every name, ID and grade here is made up.
// Grades come from a fixed-seed generator, so the demo looks the same on every machine.

export const DEMO_LOGIN = { username: "demo", password: "demo1234" };

export const PRENAMES = [
  { id: "P1", th: "นาย", en: "Mr." },
  { id: "P2", th: "นางสาว", en: "Ms." },
];

export const UNIVERSITIES = [{ id: "U1", th: "มหาวิทยาลัยสาธิต", en: "Demo University" }];

export const FACULTIES = [
  { id: "ENG", th: "คณะวิศวกรรมศาสตร์", en: "Engineering" },
  { id: "SCI", th: "คณะวิทยาศาสตร์", en: "Science" },
];

export const DEPARTMENTS = [
  { id: "CPE", facultyId: "ENG", th: "วิศวกรรมคอมพิวเตอร์", en: "Computer Engineering" },
  { id: "EE", facultyId: "ENG", th: "วิศวกรรมไฟฟ้า", en: "Electrical Engineering" },
  { id: "CS", facultyId: "SCI", th: "วิทยาการคอมพิวเตอร์", en: "Computer Science" },
  { id: "MATH", facultyId: "SCI", th: "คณิตศาสตร์", en: "Mathematics" },
];

export const COURSES = [
  { id: "CPE101", th: "การเขียนโปรแกรมคอมพิวเตอร์", credit: 3 },
  { id: "CPE102", th: "โครงสร้างข้อมูล", credit: 3 },
  { id: "CPE201", th: "การออกแบบอัลกอริทึม", credit: 3 },
  { id: "CPE202", th: "ระบบฐานข้อมูล", credit: 3 },
  { id: "CPE203", th: "วงจรดิจิทัล", credit: 3 },
  { id: "CPE204", th: "การพัฒนาเว็บแอปพลิเคชัน", credit: 3 },
  { id: "CPE301", th: "ระบบปฏิบัติการ", credit: 3 },
  { id: "CPE302", th: "เครือข่ายคอมพิวเตอร์", credit: 3 },
  { id: "MTH101", th: "แคลคูลัส 1", credit: 3 },
  { id: "MTH102", th: "แคลคูลัส 2", credit: 3 },
  { id: "PHY101", th: "ฟิสิกส์ 1", credit: 3 },
  { id: "PHY111", th: "ปฏิบัติการฟิสิกส์ 1", credit: 1 },
  { id: "ENG101", th: "ภาษาอังกฤษเพื่อการสื่อสาร", credit: 3 },
  { id: "GEN101", th: "พลเมืองศึกษา", credit: 2 },
  { id: "GEN102", th: "ทักษะการคิดและการสื่อสาร", credit: 2 },
];

// Courses taken in each term of the sample timetable.
const TERMS = [
  { year: 2567, sem: 1, courses: ["CPE101", "MTH101", "PHY101", "PHY111", "GEN101"] },
  { year: 2567, sem: 2, courses: ["CPE102", "MTH102", "ENG101", "GEN102"] },
  { year: 2568, sem: 1, courses: ["CPE201", "CPE202", "CPE203", "CPE204"] },
];

const PEOPLE = [
  ["P1", "ธนกร", "ใจดี", "CPE"], ["P2", "ปรียา", "แสงทอง", "CPE"], ["P1", "ณัฐวุฒิ", "พรหมมา", "CPE"],
  ["P2", "กมลชนก", "ศรีสุข", "CPE"], ["P1", "ภูมิพัฒน์", "วงศ์ใหญ่", "EE"], ["P2", "สุชาดา", "บุญมี", "EE"],
  ["P1", "อนุชา", "ทองคำ", "CS"], ["P2", "พิมพ์ชนก", "รักษ์ไทย", "CS"], ["P1", "วรเมธ", "สายสุวรรณ", "MATH"],
  ["P2", "ชนิดา", "มณีรัตน์", "MATH"], ["P1", "กิตติพัฒน์", "อินทร์แก้ว", "CPE"],
];

// Small deterministic generator (mulberry32).
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Each student has a "level"; their grades sit around it.
const LADDER = ["A", "B+", "B", "C+", "C", "D+", "D", "F"];
function gradesFor(seed, level) {
  const next = rng(seed);
  const out = [];
  for (const t of TERMS) {
    for (const courseId of t.courses) {
      const step = Math.round(level + (next() - 0.5) * 3);
      out.push({ courseId, year: t.year, sem: t.sem, grade: LADDER[Math.min(LADDER.length - 1, Math.max(0, step))] });
    }
  }
  return out;
}

/** A fresh copy of the whole demo database. passwordHash is filled in by the store. */
export function seedData() {
  const students = [
    {
      id: "65010001", prenameId: "P1", first: "สมชาย", last: "ทดลองใช้", universityId: "U1",
      facultyId: "ENG", deptId: "CPE", entryYear: "2567", yearLevel: "2", email: "demo@example.com", status: "กำลังศึกษา",
    },
    ...PEOPLE.map(([prenameId, first, last, deptId], i) => ({
      id: String(65010002 + i), prenameId, first, last, universityId: "U1",
      facultyId: DEPARTMENTS.find((d) => d.id === deptId).facultyId, deptId,
      entryYear: i % 4 === 3 ? "2566" : "2567", yearLevel: "2", email: "", status: "กำลังศึกษา",
    })),
  ];
  const enrollments = {};
  students.forEach((s, i) => {
    enrollments[s.id] = gradesFor(1000 + i * 17, i === 0 ? 1.3 : (i * 0.53) % 4.2);
  });
  return {
    version: 1,
    users: [{ username: DEMO_LOGIN.username, passwordHash: null, studentId: "65010001" }],
    students,
    enrollments,
  };
}
