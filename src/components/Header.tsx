import React from "react";
import "./Header.css";
import logo from "../assets/mrdk.png"; // сюда кладём картинку логотипа

const Header: React.FC = () => {
  return (
    <header className="header">
      <img src={logo} alt="logo" className="header-logo" />

      <nav className="nav-links">
        <a href="#">Чат</a>
        <a href="#">Друзья</a>
        <a href="#">Группы</a>
      </nav>
    </header>
  );
};

export default Header;