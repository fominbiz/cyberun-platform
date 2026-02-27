import React, { createContext, useState, useContext, useEffect } from 'react';

// Создаем контекст для аутентификации
const AuthContext = createContext();

// Компонент провайдера аутентификации
export const AuthProvider = ({ children }) => {
  // Состояние для хранения информации об аутентификации
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  // Проверяем сохраненную информацию об аутентификации при загрузке приложения
  useEffect(() => {
    const loggedInUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (loggedInUser && token) {
      setIsLoggedIn(true);
      setUser(JSON.parse(loggedInUser));
      console.log('Logged in user found in localStorage:', loggedInUser);
    } else {
      console.log('No logged in user found in localStorage');
    }
  }, []);

  // Функция для входа пользователя
  const login = (userData, token) => {
    setIsLoggedIn(true);
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', token);
    console.log('User logged in:', userData);
    console.log('Token set in localStorage:', token);
  };

  // Функция для выхода пользователя
  const logout = () => {
    setIsLoggedIn(false);
    setUser(null);
    // Удаляем информацию об аутентификации из localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    console.log('User logged out');
  };

  // Функция для обновления пользователя
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
    console.log('User updated:', updatedUser);
  };

  // Возвращаем провайдер аутентификации с контекстом
  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

// Хук для использования контекста аутентификации в компонентах
export const useAuth = () => useContext(AuthContext);
