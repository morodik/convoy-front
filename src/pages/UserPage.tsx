import React, { useState, useEffect } from "react";
import Header from "../components/Header";
import { Pen } from "lucide-react"; // Импортируем иконку Pen
import "./UserPage.css";

interface User {
  id: number;
  email: string;
  username: string;
  created_at: string;
  updated_at: string;
}

const UserPage: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Загрузка профиля при монтировании компонента
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          setError("Токен не найден. Пожалуйста, войдите в систему.");
          return;
        }

        const response = await fetch("http://localhost:8080/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Ошибка при загрузке профиля");
        }

        const data: User = await response.json();
        setUser(data);
        setNewUsername(data.username); // Инициализируем поле ввода текущим username
        console.log("Токен из localStorage:", token);
        console.log("Ответ от /profile:", data);
        console.log("Текущее состояние user:", data);
      } catch (err) {
        setError("Не удалось загрузить профиль");
        console.error(err);
      }
    };

    fetchProfile();
  }, []);

  // Обработчик сохранения нового username
  const handleSaveUsername = async () => {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("Токен не найден. Пожалуйста, войдите в систему.");
        setIsLoading(false);
        return;
      }

      const response = await fetch("http://localhost:8080/profile", {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username: newUsername }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Ошибка при обновлении username");
      }

      const updatedUser: User = await response.json();
      setUser(updatedUser);
      setIsEditing(false);
      setSuccessMessage("Username успешно обновлён");
    } catch (err: any) {
      setError(err.message || "Не удалось обновить username");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Обработчик нажатия иконки "Редактировать"
  const handleEditClick = () => {
    setIsEditing(true);
    setError(null);
    setSuccessMessage(null);
  };

  // Обработчик нажатия кнопки "Отмена"
  const handleCancelClick = () => {
    setIsEditing(false);
    setNewUsername(user?.username || ""); // Восстанавливаем исходный username
    setError(null);
    setSuccessMessage(null);
  };

  if (error && !isEditing) {
    return (
      <div className="user-page">
        <Header />
        <div className="profile-block">
          <h2 className="account-title">Ошибка</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="user-page">
        <Header />
        <div className="profile-block">
          <h2 className="account-title">Загрузка...</h2>
        </div>
      </div>
    );
  }

  return (
    <div className="user-page">
      <Header />
      <div className="profile-block">
        <h2 className="account-title">Аккаунт</h2>
        <div className="avatar" />
        {isEditing ? (
          <div className="edit-username">
            <input
              type="text"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value)}
              className="username-input"
              placeholder="Введите новый username"
              disabled={isLoading}
            />
            <div className="edit-buttons">
              <button
                onClick={handleSaveUsername}
                disabled={isLoading || newUsername.length < 3}
                className="save-button"
              >
                {isLoading ? "Сохранение..." : "Сохранить"}
              </button>
              <button
                onClick={handleCancelClick}
                disabled={isLoading}
                className="cancel-button"
              >
                Отмена
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="user-name">
              {user.username}
              <Pen className="edit-icon" onClick={handleEditClick} />
            </div>
            <div className="user-login">@{user.username}</div>
          </>
        )}
        {error && <p className="error-message">{error}</p>}
        {successMessage && <p className="success-message">{successMessage}</p>}
        <h3 className="info-title">Основная информация</h3>
        <div className="email-label">Почта</div>
        <div className="email-value">{user.email}</div>
      </div>
    </div>
  );
};

export default UserPage;