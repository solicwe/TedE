import React, { useEffect, useMemo, useState } from "react";
import { listRanking } from "../../../data/store.js";
import { formatGpa } from "../../../lib/grades.js";
import "./Leaderboard.css";
import ProfileIcon from "../../../assets/Icons/Profile.png";

// Anonymous ranking: other students appear without a name or student ID.
const Leaderboard = ({ currentUser, onBack }) => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedFaculty, setSelectedFaculty] = useState("all");
  const [selectedMajor, setSelectedMajor] = useState("all");
  const [selectedYear, setSelectedYear] = useState("all");

  useEffect(() => {
    listRanking()
      .then((list) => setStudents(list.filter((s) => s.credits > 0)))
      .finally(() => setLoading(false));
  }, []);

  const uniq = (list, key, label) =>
    [...new Map(list.map((s) => [s[key], s[label]])).entries()].filter(([k]) => k).sort((a, b) => String(a[1]).localeCompare(String(b[1]), "th"));

  const faculties = useMemo(() => uniq(students, "facultyId", "faculty"), [students]);
  // Only the departments of the chosen faculty.
  const majors = useMemo(
    () => uniq(students.filter((s) => selectedFaculty === "all" || s.facultyId === selectedFaculty), "deptId", "dept"),
    [students, selectedFaculty],
  );
  const years = useMemo(() => [...new Set(students.map((s) => s.year))].filter(Boolean).sort((a, b) => b - a), [students]);

  const filtered = useMemo(() => {
    let list = students;
    if (selectedFaculty !== "all") list = list.filter((s) => s.facultyId === selectedFaculty);
    if (selectedMajor !== "all") list = list.filter((s) => s.deptId === selectedMajor);
    if (selectedYear !== "all") list = list.filter((s) => s.year === selectedYear);
    return [...list].sort((a, b) => b.gpax - a.gpax).map((s, i) => ({ ...s, rank: i + 1 }));
  }, [students, selectedFaculty, selectedMajor, selectedYear]);

  const isMe = (s) => s.studentId === currentUser?.Student_ID;
  const userRank = filtered.find(isMe);
  const hasGrades = students.some(isMe);

  const handleReset = () => {
    setSelectedFaculty("all");
    setSelectedMajor("all");
    setSelectedYear("all");
  };

  return (
    <div className="leaderboard-panel-container">
      {/* Header */}
      <div className="leaderboard-header">
        <h2 className="leaderboard-title">Leaderboard</h2>
      </div>

      <div className="leaderboard-divider"></div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>กำลังโหลดข้อมูล...</p>
        </div>
      ) : (
        <>
          {/* Scrollable Content */}
          <div className="leaderboard-scroll">
            {/* Filters */}
            <div className="leaderboard-filters">
              <div className="filter-group">
                <label className="filter-label" htmlFor="lb-fac">คณะ</label>
                <select
                  id="lb-fac"
                  className="filter-select"
                  value={selectedFaculty}
                  onChange={(e) => { setSelectedFaculty(e.target.value); setSelectedMajor("all"); }}
                >
                  <option value="all">ทั้งหมด</option>
                  {faculties.map(([id, name]) => (
                    <option key={id} value={id}>{name}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label" htmlFor="lb-dept">สาขา</label>
                <select
                  id="lb-dept"
                  className="filter-select"
                  value={selectedMajor}
                  onChange={(e) => setSelectedMajor(e.target.value)}
                >
                  <option value="all">ทั้งหมด</option>
                  {majors.map(([id, name]) => (
                    <option key={id} value={id}>{name}</option>
                  ))}
                </select>
              </div>

              <div className="filter-group">
                <label className="filter-label" htmlFor="lb-year">ปีเข้า</label>
                <select
                  id="lb-year"
                  className="filter-select"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                >
                  <option value="all">ทั้งหมด</option>
                  {years.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-actions">
                <button className="btn-reset" onClick={handleReset}>
                  รีเซ็ต
                </button>
              </div>
            </div>

            {/* User Stats Box */}
            {userRank && (
              <div className="user-stats-box">
                <div className="stats-header">
                  <span>ข้อมูลของคุณ</span>
                </div>
                <div className="stats-content">
                  <div className="stat-item">
                    <span className="stat-label">อันดับ</span>
                    <span className="stat-value">#{userRank.rank}</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <span className="stat-label">GPAX</span>
                    <span className="stat-value">{formatGpa(userRank.gpax)}</span>
                  </div>
                </div>
                <div className="stats-rank">
                  <span>จากทั้งหมด {filtered.length} คน</span>
                </div>
              </div>
            )}

            {!hasGrades && (
              <p className="leaderboard-note">คุณยังไม่มีผลการเรียน บันทึกเกรดที่ GPA Calculator ก่อน จึงจะมีอันดับ</p>
            )}

            {/* Leaderboard List */}
            <div className="leaderboard-list">
              {filtered.length === 0 ? (
                <div className="empty-state">
                  <p>ไม่พบข้อมูลตามเงื่อนไข</p>
                </div>
              ) : (
                filtered.map((p) => (
                  <div
                    key={p.studentId}
                    className={`leaderboard-card ${
                      p.rank <= 3 ? "top-rank" : ""
                    } ${isMe(p) ? "current-user" : ""}`}
                  >
                    {/* Rank */}
                    <div className="card-rank">
                      <span className="rank-number">#{p.rank}</span>
                    </div>

                    {/* Avatar */}
                    <div className="card-avatar">
                      <img src={ProfileIcon} alt="" />
                    </div>

                    {/* Info */}
                    <div className="card-info">
                      <div className="card-name">{isMe(p) ? "คุณ" : "ไม่ระบุชื่อ"}</div>
                      <div className="card-details">
                        <span className="major">{p.dept}</span>
                        <span className="divider">,</span>
                        <span className="student-id">ปีเข้า {p.year}</span>
                      </div>
                    </div>

                    {/* Scores */}
                    <div className="card-scores">
                      <div className="score-item">
                        <div className="score-value">{formatGpa(p.gpax)}</div>
                        <div className="score-label">GPAX</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Footer with Back Button */}
          <div className="leaderboard-footer">
            <button className="red-btn" onClick={onBack}>ย้อนกลับ</button>
          </div>
        </>
      )}
    </div>
  );
};

export default Leaderboard;
