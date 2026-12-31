import React, { createContext, useContext, useState } from "react";

const AppContext = createContext();
import {API_BASE} from "../config"

const API_BASE_URL = `${API_BASE}`;

export function AppProvider({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState(null);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  async function login(email, password) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || errorData.error || "Login failed");
    }

    const data = await response.json();

    console.log("========== LOGIN ==========");
console.log("Full response:", data);
console.log("User:", data.user);
console.log("Permissions:", data.user?.permissions);

    setUser(data.user);

    return data.user;
  }

  function logout() {
    setUser(null);
  }

  return (
    <AppContext.Provider
      value={{
        isSidebarOpen,
        toggleSidebar,
        searchQuery,
        setSearchQuery,
        user,
        setUser,
        login,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  return context;
}
