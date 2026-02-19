'use client';

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { User, LoginPayload, RegisterPayload } from '@/types';
import authService from '@/services/authService';

interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    isAdmin: boolean;
    login: (payload: LoginPayload) => Promise<{ success: boolean; message: string }>;
    register: (payload: RegisterPayload) => Promise<{ success: boolean; message: string }>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const isAuthenticated = !!user;
    const isAdmin = user?.role === 'ADMIN';

    // Load user from cookies on mount
    useEffect(() => {
        const savedUser = authService.getUser();
        const accessToken = authService.getAccessToken();

        if (savedUser && accessToken) {
            setUser(savedUser);
        }
        setIsLoading(false);
    }, []);

    // Auto-refresh access token setiap 13 menit (sebelum expired 15 menit)
    useEffect(() => {
        if (!isAuthenticated) return;

        const REFRESH_INTERVAL = 13 * 60 * 1000; // 13 menit

        const refreshInterval = setInterval(async () => {
            const success = await authService.refreshAccessToken();
            if (!success) {
                // Refresh token juga expired, logout user
                setUser(null);
            }
        }, REFRESH_INTERVAL);

        return () => clearInterval(refreshInterval);
    }, [isAuthenticated]);

    const login = useCallback(async (payload: LoginPayload) => {
        const result = await authService.login(payload);

        if (result.success && result.data) {
            setUser(result.data.user);
            return { success: true, message: result.message || 'Login berhasil' };
        }

        return { success: false, message: result.error || result.message || 'Login gagal' };
    }, []);

    const register = useCallback(async (payload: RegisterPayload) => {
        const result = await authService.register(payload);

        if (result.success) {
            return { success: true, message: result.message || 'Register berhasil' };
        }

        return { success: false, message: result.error || result.message || 'Register gagal' };
    }, []);

    const logout = useCallback(async () => {
        await authService.logout();
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated,
                isLoading,
                isAdmin,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
