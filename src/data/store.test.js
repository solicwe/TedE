import { beforeEach, describe, expect, it } from "vitest";
import * as store from "./store.js";
import { DEMO_LOGIN } from "./seed.js";

function mapStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}

const newStudent = {
  username: "mint", password: "secret1", confirm: "secret1", studentId: "66010099", prenameId: "P2",
  firstName: "มินท์", lastName: "ทดสอบ", universityId: "U1", facultyId: "ENG", deptId: "CPE",
  entryYear: "2568", yearLevel: "1", email: "mint@example.com", status: "กำลังศึกษา",
};

beforeEach(() => store.useStorage(mapStorage()));

describe("login", () => {
  it("signs in the demo account", async () => {
    const u = await store.login(DEMO_LOGIN.username, DEMO_LOGIN.password);
    expect(u.Student_ID).toBe("65010001");
    expect(u.DisplayName).toBe("นาย สมชาย ทดลองใช้");
    expect(u.DeptName_TH).toBe("วิศวกรรมคอมพิวเตอร์");
  });
  it("rejects a wrong password and an unknown user", async () => {
    await expect(store.login("demo", "nope")).rejects.toThrow("รหัสผ่านไม่ถูกต้อง");
    await expect(store.login("ghost", "x")).rejects.toThrow("ไม่พบชื่อผู้ใช้");
  });
});

describe("signUp", () => {
  it("creates an account that can sign in, with no grades yet", async () => {
    const u = await store.signUp(newStudent);
    expect(u.DisplayName).toBe("นางสาว มินท์ ทดสอบ");
    expect((await store.login("mint", "secret1")).Student_ID).toBe("66010099");
    expect(await store.listEnrollments("66010099")).toEqual([]);
  });
  it("refuses duplicates and bad input", async () => {
    await store.signUp(newStudent);
    await expect(store.signUp({ ...newStudent, studentId: "66010100" })).rejects.toThrow("ชื่อผู้ใช้นี้มีอยู่แล้ว");
    await expect(store.signUp({ ...newStudent, username: "x2" })).rejects.toThrow("รหัสนักศึกษานี้ถูกใช้แล้ว");
    await expect(store.signUp({ ...newStudent, username: "x3", confirm: "other" })).rejects.toThrow("ไม่ตรงกัน");
    await expect(store.signUp({ ...newStudent, username: "x4", deptId: "CS" })).rejects.toThrow("สาขาไม่อยู่ในคณะ");
  });
});

describe("grades", () => {
  it("saves grades and replaces a course taken again in the same term", async () => {
    await store.signUp(newStudent);
    await store.saveEnrollments("66010099", [{ courseId: "CPE101", year: "2568", sem: "1", grade: "B" }]);
    await store.saveEnrollments("66010099", [{ courseId: "CPE101", year: "2568", sem: "1", grade: "A" }]);
    expect(await store.listEnrollments("66010099")).toEqual([{ courseId: "CPE101", year: 2568, sem: 1, grade: "A" }]);
  });
  it("ranks every student without names", async () => {
    const r = await store.listRanking();
    expect(r.length).toBe(12);
    expect(r.every((x) => x.gpax >= 0 && x.gpax <= 4 && !("name" in x))).toBe(true);
  });
});

describe("profile and reset", () => {
  it("updates the profile and resets to the sample data", async () => {
    const u = await store.updateProfile("65010001", { first: "สมหญิง", last: "ทดลอง", email: "a@b.co", status: "กำลังศึกษา" });
    expect(u.FirstName_TH).toBe("สมหญิง");
    store.resetDemo();
    expect((await store.login("demo", "demo1234")).FirstName_TH).toBe("สมชาย");
  });
});
