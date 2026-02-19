'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Loader2 } from 'lucide-react';

interface RouteGuardProps {
    children: ReactNode;
    requiredRole?: 'ADMIN' | 'USER';
    requireAuth?: boolean;
}

export default function RouteGuard({ children, requiredRole, requireAuth = true }: RouteGuardProps) {
    const { user, isAuthenticated, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (isLoading) return;

        if (requireAuth && !isAuthenticated) {
            router.push('/login');
            return;
        }

        if (requiredRole && user?.role !== requiredRole) {
            router.push('/');
            return;
        }
    }, [isLoading, isAuthenticated, user, requiredRole, requireAuth, router]);

    if (isLoading) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                    <p className="text-gray-500 dark:text-gray-400">Loading...</p>
                </div>
            </div>
        );
    }

    if (requireAuth && !isAuthenticated) return null;
    if (requiredRole && user?.role !== requiredRole) return null;

    return <>{children}</>;
}
