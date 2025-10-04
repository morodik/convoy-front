import React, { useState } from "react";
import "./LoginPage.css";
import logo from "../assets/mrdk.png";
import { useNavigate } from "react-router-dom";

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegisterClick = () => {
    navigate("/register");
  };

  const handleLogin = async () => {
    try {
      const response = await fetch("http://localhost:8080/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка входа");
        return;
      }

      // Сохраняем токен в localStorage
      console.log("Ответ от /login:", data);
      localStorage.setItem("token", data.token);
      
      navigate("/profile");
    } catch (err) {
      setError("Произошла ошибка при входе");
    }
  };

  return (
    <div className="login-page">
      <img src={logo} alt="logo" className="logo" />
      <div className="login-form">
        <h2>Вход</h2>
        {error && <p className="error-message">{error}</p>}
        <input
          type="email"
          placeholder="Номер телефона или эл. почта"
          className="input-field"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Пароль"
          className="input-field"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <a href="#" className="forgot-password">
          Забыли пароль?
        </a>
        <button className="login-button" onClick={handleLogin}>
          Войти
        </button>
        <p className="or-text">или</p>
        <button className="register-button" onClick={handleRegisterClick}>
          Зарегистрироваться
        </button>
      </div>
    </div>
  );
};

export default LoginPage;