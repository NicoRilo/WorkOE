import { useMemo, useState } from 'react';
import { AuthContext } from './authContextValue';
const STORAGE_KEY = 'workoe_user';

export const AuthProvider = ({ children }) => {
  // Inicializamos desde localStorage para mantener la sesion al recargar.
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error('Error parsing stored user', error);
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    return null;
  });

  const login = (userData) => {
    // Guardamos el usuario completo porque incluye empresa y rol.
    setUser(userData);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
  };

  const logout = () => {
    // Borramos estado y almacenamiento local para cerrar sesion del todo.
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  };

  const value = useMemo(
    () => ({ user, login, logout, isLoggedIn: Boolean(user) }),
    [user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
