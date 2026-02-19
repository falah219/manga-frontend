import { ApiResponse, AuthResponse, LoginPayload, RegisterPayload, User } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

// Cookie helpers
function setCookie(name: string, value: string, days: number) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name: string): string | null {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
}

function deleteCookie(name: string) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

class AuthService {
    // Token management via cookies
    getAccessToken(): string | null {
        if (typeof window === 'undefined') return null;
        return getCookie('accessToken');
    }

    getRefreshToken(): string | null {
        if (typeof window === 'undefined') return null;
        return getCookie('refreshToken');
    }

    setTokens(accessToken: string, refreshToken: string) {
        // Access token: 15 minutes (short-lived)
        setCookie('accessToken', accessToken, 1); // 1 day max, auto-refresh handles expiry
        // Refresh token: 7 days
        setCookie('refreshToken', refreshToken, 7);
    }

    clearTokens() {
        deleteCookie('accessToken');
        deleteCookie('refreshToken');
    }

    // Save user data in cookie (JSON stringified)
    setUser(user: User) {
        setCookie('user', JSON.stringify(user), 7);
    }

    getUser(): User | null {
        if (typeof window === 'undefined') return null;
        const userStr = getCookie('user');
        if (!userStr) return null;
        try {
            return JSON.parse(userStr);
        } catch {
            return null;
        }
    }

    clearUser() {
        deleteCookie('user');
    }

    // API calls
    async login(payload: LoginPayload): Promise<ApiResponse<AuthResponse>> {
        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    message: result.message || 'Login gagal',
                    data: null as any,
                    error: result.message || 'Login gagal',
                };
            }

            // Save tokens and user to cookies
            if (result.data) {
                this.setTokens(result.data.accessToken, result.data.refreshToken);
                this.setUser(result.data.user);
            }

            return {
                success: true,
                message: result.message || 'Login berhasil',
                data: result.data,
            };
        } catch (error) {
            console.error('Login error:', error);
            return {
                success: false,
                data: null as any,
                error: 'Gagal terhubung ke server',
            };
        }
    }

    async register(payload: RegisterPayload): Promise<ApiResponse<AuthResponse>> {
        try {
            const response = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                return {
                    success: false,
                    message: result.message || 'Register gagal',
                    data: null as any,
                    error: result.message || 'Register gagal',
                };
            }

            return {
                success: true,
                message: result.message || 'Register berhasil',
                data: result.data,
            };
        } catch (error) {
            console.error('Register error:', error);
            return {
                success: false,
                data: null as any,
                error: 'Gagal terhubung ke server',
            };
        }
    }

    async refreshAccessToken(): Promise<boolean> {
        try {
            const refreshToken = this.getRefreshToken();
            if (!refreshToken) return false;

            const response = await fetch(`${API_BASE}/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken }),
            });

            if (!response.ok) {
                this.clearTokens();
                this.clearUser();
                return false;
            }

            const result = await response.json();
            if (result.data) {
                this.setTokens(result.data.accessToken, result.data.refreshToken);
                if (result.data.user) {
                    this.setUser(result.data.user);
                }
            }
            return true;
        } catch (error) {
            console.error('Token refresh error:', error);
            this.clearTokens();
            this.clearUser();
            return false;
        }
    }

    async logout(): Promise<void> {
        try {
            const accessToken = this.getAccessToken();
            const refreshToken = this.getRefreshToken();
            if (refreshToken) {
                await fetch(`${API_BASE}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(accessToken ? { 'Authorization': `Bearer ${accessToken}` } : {}),
                    },
                    body: JSON.stringify({ refreshToken }),
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.clearTokens();
            this.clearUser();
        }
    }

    async getProfile(): Promise<ApiResponse<User>> {
        try {
            const accessToken = this.getAccessToken();
            if (!accessToken) {
                return { success: false, data: null as any, error: 'Not authenticated' };
            }

            const response = await fetch(`${API_BASE}/auth/profile`, {
                headers: { 'Authorization': `Bearer ${accessToken}` },
            });

            if (!response.ok) {
                // Try refresh if 401
                if (response.status === 401) {
                    const refreshed = await this.refreshAccessToken();
                    if (refreshed) {
                        return this.getProfile(); // Retry with new token
                    }
                }
                return { success: false, data: null as any, error: 'Failed to get profile' };
            }

            const result = await response.json();
            return { success: true, data: result.data };
        } catch (error) {
            console.error('Get profile error:', error);
            return { success: false, data: null as any, error: 'Failed to get profile' };
        }
    }

    // Helper: make authenticated request
    async authenticatedFetch(url: string, options: RequestInit = {}): Promise<Response> {
        let accessToken = this.getAccessToken();

        const makeRequest = (token: string | null) => {
            return fetch(url, {
                ...options,
                headers: {
                    ...options.headers,
                    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
                },
            });
        };

        let response = await makeRequest(accessToken);

        // If 401, try refresh and retry
        if (response.status === 401) {
            const refreshed = await this.refreshAccessToken();
            if (refreshed) {
                accessToken = this.getAccessToken();
                response = await makeRequest(accessToken);
            }
        }

        return response;
    }
}

export default new AuthService();
