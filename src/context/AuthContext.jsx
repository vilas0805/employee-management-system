import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    const saved = localStorage.getItem("ems_admin");
    return saved ? JSON.parse(saved) : null;
  });

  const login = (adminData) => {
    const safeData = {
      id: adminData.id,
      name: adminData.name,
      email: adminData.email,
    };
    localStorage.setItem("ems_admin", JSON.stringify(safeData));
    setAdmin(safeData);
  };

  const logout = () => {
    localStorage.removeItem("ems_admin");
    setAdmin(null);
  };

  return (
    <AuthContext.Provider
      value={{ admin, login, logout, isAuthenticated: !!admin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
