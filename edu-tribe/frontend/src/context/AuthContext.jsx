
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("edu_tribe_token");

    if (!token) {
      setLoading(false);
      return;
    }

    api.get("/auth/me")
      .then((response) => {
        setUser(response.data.user);
      })
      .catch(() => {
        localStorage.removeItem("edu_tribe_token");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const login = async (payload) => {
    const { data } = await api.post("/auth/login", payload);

    localStorage.setItem("edu_tribe_token", data.token);
    setUser(data.user);

    return data.user;
  };

  const register = async (payload) => {
    try {
      console.log("REGISTER PAYLOAD:", payload);

      const { data } = await api.post("/auth/register", payload);

      console.log("REGISTER SUCCESS:", data);

      localStorage.setItem("edu_tribe_token", data.token);
      setUser(data.user);

      return data.user;
    } catch (error) {
      console.error("REGISTER ERROR:", error);
      console.error("STATUS:", error.response?.status);
      console.error("SERVER MESSAGE:", error.response?.data);

      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem("edu_tribe_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
