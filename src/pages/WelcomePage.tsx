import React from "react";
import { useNavigate } from "react-router-dom";
import "./WelcomePage.css";
import logo from "../assets/mrdk.png";

const WelcomePage: React.FC = () => {
  const navigate = useNavigate();

  const handleStart = () => {
    navigate("/login"); // переход на страницу авторизации
  };

  return (
    <div className="welcome">
      <img src={logo} alt="logo" className="logo" />

      <button className="start-button" onClick={handleStart}>
        Начать пользоваться
      </button>
    </div>
  );
};

export default WelcomePage;