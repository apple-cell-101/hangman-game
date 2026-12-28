import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(
    () => localStorage.getItem("hangmanUsername") || ""
  );

  const login = (name) => {
    localStorage.setItem("hangmanUsername", name);
    setUsername(name);
  };

  const logout = () => {
    localStorage.removeItem("hangmanUsername");
    setUsername("");
  };

  return (
    <AuthContext.Provider value={{ username, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
