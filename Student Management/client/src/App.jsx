import AttendanceReport from "./AttendanceReport";
import React, { useState } from "react";
import StudentDashboard from "./StudentDashboard";
import Attendance from "./Attendance";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [activePage, setActivePage] = useState("dashboard");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("Please wait...");

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await fetch(
        `http://localhost:5000/api/auth/${endpoint}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            isLogin ? { email, password } : { name, email, password }
          ),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || "Something went wrong");
        return;
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setToken(data.token);
      } else {
        setMessage("Registration successful! Please login.");
        setIsLogin(true);
        setPassword("");
      }
    } catch {
      setMessage("Server connection failed.");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setActivePage("dashboard");
  };

  if (token) {
    return (
      <div>
        <nav className="main-navigation">
          <h2>Student Management System</h2>

          <div className="nav-buttons">
            <button onClick={() => setActivePage("dashboard")}>
              Dashboard
            </button>

            <button onClick={() => setActivePage("attendance")}>
              Attendance
            </button>

            <button onClick={() => setActivePage("report")}>
              Attendance Report
            </button>

            <button onClick={logout}>
              Logout
            </button>
          </div>
        </nav>

        {activePage === "dashboard" ? (
          <StudentDashboard onLogout={logout} />
        ) : activePage === "attendance" ? (
          <Attendance />
        ) : (
          <AttendanceReport />
        )}
      </div>
    );
  }

  return (
    <div className="auth-container">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Student Management</h1>
        <p>{isLogin ? "Admin Login" : "Create Admin Account"}</p>

        {!isLogin && (
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button type="submit">
          {isLogin ? "Login" : "Register"}
        </button>

        <p>{message}</p>

        <span
          onClick={() => {
            setIsLogin(!isLogin);
            setMessage("");
          }}
        >
          {isLogin
            ? "Create a new admin account"
            : "Already have an account? Login"}
        </span>
      </form>
    </div>
  );
}

export default App;
