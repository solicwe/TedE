import React, { useEffect, useState } from "react";
//Background & Logo
import GridBackground from "./components/common/GridBackground.jsx";
import Logo from "./components/common/Logo.jsx";
//Authentication
import LoginForm from "./components/Authentication/LoginForm.jsx";
import SignUpForm from "./components/Authentication/SignUpForm.jsx";
//Dashboard
import Dashboard from "./components/Dashboard/Dashboard.jsx";
//Pages
import Calculator from "./components/pages/Calculator/Calculator.jsx";
import Leaderboard from "./components/pages/Leaderboard/Leaderboard.jsx";
import Files from "./components/pages/Files/Files.jsx";

const ANIM_MS = 300;
const SESSION_KEY = "tede-demo-session";
// Screens shown inside the same framed box as the home screen.
const FRAMED = ["calculator", "leaderboard", "files"];

// Keeps the signed-in user for this browser tab, so a page refresh does not sign out.
function savedUser() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY)) || null;
  } catch {
    return null;
  }
}

export default function App() {
  const [user, setUser] = useState(savedUser);
  const [view, setView] = useState(() => (savedUser() ? "dashboard" : "login"));
  const [boxOpen, setBoxOpen] = useState(false);
  const [animLock, setAnimLock] = useState(false);

  // Open the box by itself after the logo appears; before, a visitor saw only the logo and had to guess to click it.
  useEffect(() => {
    const t = setTimeout(() => setBoxOpen(true), 450);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (user) sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    else sessionStorage.removeItem(SESSION_KEY);
  }, [user]);

  const go = (targetView) => {
    if (animLock) return;
    setAnimLock(true);
    setBoxOpen(false);
    setTimeout(() => {
      setView(targetView);
      setBoxOpen(true);
      setTimeout(() => setAnimLock(false), ANIM_MS);
    }, ANIM_MS);
  };

  const signIn = (userData) => {
    setUser(userData);
    go("dashboard");
  };

  const handleLogout = () => {
    setUser(null);
    go("login");
  };

  const handleBack = () => go("dashboard");
  const handleUpdateUser = (newUser) => setUser((prev) => ({ ...prev, ...newUser }));

  const renderView = () => {
    const needUser = ["dashboard", "calculator", "leaderboard", "files"];
    if (needUser.includes(view) && !user) {
      return <LoginForm onLogin={signIn} onSignUpLink={() => go("signup")} />;
    }
    switch (view) {
      case "signup":
        return <SignUpForm onBack={() => go("login")} onComplete={signIn} />;
      case "calculator":
        return <Calculator studentId={user.Student_ID} onBack={handleBack} />;
      case "files":
        return <Files currentUser={user} onBack={handleBack} />;
      case "leaderboard":
        return <Leaderboard currentUser={user} onBack={handleBack} />;
      case "dashboard":
        return <Dashboard user={user} onLogout={handleLogout} onNavigate={go} onUpdate={handleUpdateUser} />;
      default:
        return <LoginForm onLogin={signIn} onSignUpLink={() => go("signup")} />;
    }
  };

  return (
    <>
      <GridBackground />
      <Logo isOpen={boxOpen} onToggleBox={() => setBoxOpen((p) => !p)} />
      <div className={`center-box ${boxOpen ? "active" : "closing"}`}>
        <div className="inner-bg">
          {user && FRAMED.includes(view) ? <div className="page-frame">{renderView()}</div> : renderView()}
        </div>
      </div>
    </>
  );
}
