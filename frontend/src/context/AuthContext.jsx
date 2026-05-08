import { useState } from "react";
import { loginUser, registerUser } from "../api/authApi";
import { AuthContext } from "./auth-context";

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem("token");
        const role = localStorage.getItem("role");
        const name = localStorage.getItem("name");
        const id = localStorage.getItem("id");
        const batch = localStorage.getItem("batch");

        if (token) {
            return { token, role, name, id, batch };
        }
        return null;
    });

    const login = async (email, password) => {
        const res = await loginUser({ email, password });
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.user.role);
        localStorage.setItem("name", res.data.user.name);
        localStorage.setItem("id", res.data.user._id);
        localStorage.setItem("batch", res.data.user.batch || "");
        setUser({
            token: res.data.token,
            role: res.data.user.role,
            name: res.data.user.name,
            id: res.data.user._id,
            batch: res.data.user.batch || ""
        });
        return res.data.user;
    };

    const register = async (name, email, password, role, batch) => {
        const res = await registerUser({ name, email, password, role, batch });
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.user.role);
        localStorage.setItem("name", res.data.user.name);
        localStorage.setItem("id", res.data.user._id);
        localStorage.setItem("batch", res.data.user.batch || batch || "");
        setUser({
            token: res.data.token,
            role: res.data.user.role,
            name: res.data.user.name,
            id: res.data.user._id,
            batch: res.data.user.batch || batch || ""
        });
        return res.data.user;
    };

    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        localStorage.removeItem("name");
        localStorage.removeItem("id");
        localStorage.removeItem("batch");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
