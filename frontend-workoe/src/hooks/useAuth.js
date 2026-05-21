import { useContext } from 'react';
import { AuthContext } from '../context/authContextValue';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    // Ayuda a detectar rapidamente si una pantalla se usa fuera de AuthProvider.
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
