// The demo's database: plain JSON in the browser's localStorage, so the demo needs no server.
// Every function is async, like the Firestore calls it replaces, so the screens did not change shape.

import bcrypt from "bcryptjs";
import { COURSES, DEMO_LOGIN, DEPARTMENTS, FACULTIES, PRENAMES, UNIVERSITIES, seedData } from "./seed.js";
import { summarize } from "../lib/grades.js";

const KEY = "tede-demo-v1";
const HASH_ROUNDS = 8;

let storage = typeof localStorage !== "undefined" ? localStorage : null;
let memory = null; // used when there is no localStorage (tests)

/** Tests pass a Map-like object here. */
export function useStorage(s) {
  storage = s;
  memory = null;
}

function read() {
  try {
    const raw = storage ? storage.getItem(KEY) : memory;
    const data = raw ? JSON.parse(raw) : null;
    if (data && data.version === 1) return data;
  } catch {
    // broken JSON: start again from the sample data
  }
  const fresh = seedData();
  fresh.users[0].passwordHash = bcrypt.hashSync(DEMO_LOGIN.password, HASH_ROUNDS);
  write(fresh);
  return fresh;
}

function write(data) {
  const raw = JSON.stringify(data);
  if (storage) storage.setItem(KEY, raw);
  else memory = raw;
}

/** Throws this when the user did something the app should explain. */
export class DemoError extends Error {}

const byId = (list, id) => list.find((x) => x.id === id) || {};
const courseCredit = (id) => byId(COURSES, id).credit || 0;

/** The user object the screens use, built from a student record. */
function profileOf(data, studentId) {
  const s = data.students.find((x) => x.id === studentId);
  if (!s) throw new DemoError("ไม่พบข้อมูลนักศึกษา");
  const user = data.users.find((u) => u.studentId === studentId) || {};
  const prename = byId(PRENAMES, s.prenameId).th || "";
  return {
    Username: user.username || "",
    Student_ID: s.id,
    Prename_TH: prename,
    FirstName_TH: s.first,
    LastName_TH: s.last,
    DisplayName: [prename, s.first, s.last].filter(Boolean).join(" ") || user.username || "Guest",
    Email: s.email,
    Status_Student: s.status,
    EntryYear: s.entryYear,
    YearLevel: s.yearLevel,
    Faculty_ID: s.facultyId,
    Dept_ID: s.deptId,
    UniversityName_TH: byId(UNIVERSITIES, s.universityId).th || "-",
    FacultyName_TH: byId(FACULTIES, s.facultyId).th || "-",
    DeptName_TH: byId(DEPARTMENTS, s.deptId).th || "-",
  };
}

export async function login(username, password) {
  const data = read();
  const name = String(username || "").trim();
  if (!name || !password) throw new DemoError("กรอกชื่อผู้ใช้และรหัสผ่าน");
  const user = data.users.find((u) => u.username.toLowerCase() === name.toLowerCase());
  if (!user) throw new DemoError("ไม่พบชื่อผู้ใช้นี้");
  if (!bcrypt.compareSync(password, user.passwordHash || "")) throw new DemoError("รหัสผ่านไม่ถูกต้อง");
  return profileOf(data, user.studentId);
}

export async function getMasterData() {
  return { prenames: PRENAMES, universities: UNIVERSITIES, faculties: FACULTIES, departments: DEPARTMENTS };
}

/** Creates the account and the student record together; returns the new user. */
export async function signUp(form) {
  const data = read();
  const f = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));
  const need = [
    ["username", "ชื่อผู้ใช้"], ["password", "รหัสผ่าน"], ["studentId", "รหัสนักศึกษา"], ["prenameId", "คำนำหน้า"],
    ["firstName", "ชื่อ"], ["lastName", "นามสกุล"], ["universityId", "มหาวิทยาลัย"], ["facultyId", "คณะ"],
    ["deptId", "สาขา"], ["email", "อีเมล"],
  ];
  const missing = need.find(([k]) => !f[k]);
  if (missing) throw new DemoError(`กรอก${missing[1]}`);
  if (f.password.length < 6) throw new DemoError("รหัสผ่านต้องยาวอย่างน้อย 6 ตัว");
  if (form.password !== form.confirm) throw new DemoError("รหัสผ่านไม่ตรงกัน");
  if (!/^\d{8,13}$/.test(f.studentId)) throw new DemoError("รหัสนักศึกษาต้องเป็นตัวเลข 8 ถึง 13 หลัก");
  if (!/^\S+@\S+\.\S+$/.test(f.email)) throw new DemoError("รูปแบบอีเมลไม่ถูกต้อง");
  if (f.entryYear && !/^25\d\d$/.test(f.entryYear)) throw new DemoError("ปีที่เข้าต้องเป็นปี พ.ศ. 4 หลัก เช่น 2567");
  if (byId(DEPARTMENTS, f.deptId).facultyId !== f.facultyId) throw new DemoError("สาขาไม่อยู่ในคณะที่เลือก");
  if (data.users.some((u) => u.username.toLowerCase() === f.username.toLowerCase())) throw new DemoError("ชื่อผู้ใช้นี้มีอยู่แล้ว");
  if (data.students.some((s) => s.id === f.studentId)) throw new DemoError("รหัสนักศึกษานี้ถูกใช้แล้ว");

  data.users.push({ username: f.username, passwordHash: bcrypt.hashSync(form.password, HASH_ROUNDS), studentId: f.studentId });
  data.students.push({
    id: f.studentId, prenameId: f.prenameId, first: f.firstName, last: f.lastName, universityId: f.universityId,
    facultyId: f.facultyId, deptId: f.deptId, entryYear: f.entryYear || "", yearLevel: f.yearLevel || "",
    email: f.email, gender: f.gender || "", status: f.status || "กำลังศึกษา",
  });
  data.enrollments[f.studentId] = [];
  write(data);
  return profileOf(data, f.studentId);
}

export async function updateProfile(studentId, { first, last, email, status }) {
  const data = read();
  const s = data.students.find((x) => x.id === studentId);
  if (!s) throw new DemoError("ไม่พบข้อมูลนักศึกษา");
  if (!String(first || "").trim()) throw new DemoError("กรอกชื่อ");
  if (email && !/^\S+@\S+\.\S+$/.test(email.trim())) throw new DemoError("รูปแบบอีเมลไม่ถูกต้อง");
  Object.assign(s, { first: first.trim(), last: String(last || "").trim(), email: String(email || "").trim(), status });
  write(data);
  return profileOf(data, studentId);
}

export async function listCourses() {
  return COURSES;
}

export const creditOf = courseCredit;

export async function listEnrollments(studentId) {
  return read().enrollments[studentId] || [];
}

/** Adds or replaces grades: one grade per course per year and term. */
export async function saveEnrollments(studentId, rows) {
  const data = read();
  const list = data.enrollments[studentId] || [];
  for (const r of rows) {
    const row = { courseId: r.courseId, year: Number(r.year), sem: Number(r.sem), grade: r.grade };
    const i = list.findIndex((e) => e.courseId === row.courseId && e.year === row.year && e.sem === row.sem);
    if (i >= 0) list[i] = row;
    else list.push(row);
  }
  data.enrollments[studentId] = list;
  write(data);
  return list;
}

/** Every student's GPAX, with no names: the screen shows only rank, faculty, department and year. */
export async function listRanking() {
  const data = read();
  return data.students.map((s) => {
    const sum = summarize(data.enrollments[s.id] || [], courseCredit);
    return {
      studentId: s.id,
      facultyId: s.facultyId,
      faculty: byId(FACULTIES, s.facultyId).th || "-",
      deptId: s.deptId,
      dept: byId(DEPARTMENTS, s.deptId).th || "-",
      year: s.entryYear,
      credits: sum.totalCredits,
      gpax: sum.gpa,
    };
  });
}

/** Puts the sample data back, removing every change and account made in this browser. */
export function resetDemo() {
  if (storage) storage.removeItem(KEY);
  memory = null;
}
