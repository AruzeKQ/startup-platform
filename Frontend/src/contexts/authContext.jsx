import { createContext, useState } from "react";

export const userContext = createContext();

function getStoredToken() {
    const raw = localStorage.getItem('token');
    if (!raw || raw === 'undefined' || raw === 'null') return null;
    return raw;
}

function getStoredUser() {
    try {
        const raw = localStorage.getItem('user');
        if (!raw || raw === 'undefined' || raw === 'null') return null;
        return JSON.parse(raw);
    } catch {
        return null;
    }
}

export function UserContextProvider({ children }) {
    const [user, setUser] = useState(getStoredUser);
    const [token, setToken] = useState(getStoredToken);

    return (
        <userContext.Provider value={{ user, setUser, token, setToken }}>
            {children}
        </userContext.Provider>
    );
}
