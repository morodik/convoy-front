import React, { useState } from "react";
import "./RegisterPage.css";
import logo from "../assets/mrdk.png";
import { useNavigate } from "react-router-dom";

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if (password !== confirmPassword) {
      setError("Пароли не совпадают");
      return;
    }

    try {
      const response = await fetch("http://localhost:8080/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, confirm_password: confirmPassword }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка регистрации");
        return;
      }

      // Сохраняем токен и перенаправляем на профиль
      localStorage.setItem("token", data.token);
      navigate("/profile");
    } catch (err) {
      setError("Произошла ошибка при регистрации");
    }
  };

  return (
    <div className="register-page">
      <img src={logo} alt="logo" className="logo" />
      <div className="register-form">
        <h2>Регистрация</h2>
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
        <input
          type="password"
          placeholder="Подтвердите пароль..."
          className="input-field"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <button className="register-button1" onClick={handleRegister}>
          Зарегистрироваться
        </button>
        <a
          href="#"
          className="back-link"
          onClick={(e) => {
            e.preventDefault();
            navigate("/login");
          }}
        >
          Назад
        </a>
      </div>
    </div>
  );
};

export default RegisterPage;