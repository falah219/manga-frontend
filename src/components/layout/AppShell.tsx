// src/components/layout/AppShell.tsx
'use client';

import { useState } from 'react';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Footer from './Footer';

interface AppShellProps {
    children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
            {/* Navbar tetap di atas */}
            <Navbar onMenuClick={() => setSidebarOpen(true)} />

            {/* Tambahkan 'flex' di sini agar Sidebar dan Main bersebelahan di Desktop */}
            <div className="flex flex-1 pt-16">

                {/* Sidebar menerima state */}
                <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

                {/* Main Content mengisi sisa ruang (flex-1) */}
                <main className="flex-1 overflow-y-auto p-4">
                    {children}
                </main>
            </div>

            {/* Footer */}
            <Footer />
        </div>
    );
}