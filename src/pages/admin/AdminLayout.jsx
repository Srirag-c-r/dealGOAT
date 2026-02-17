import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import { Menu, Bell, User } from 'lucide-react';

const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    return (
        <div className="admin-layout flex h-screen bg-executive-950">
            {/* Sidebar */}
            <AdminSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top Header */}
                <header className="bg-executive-900 shadow-md shadow-black/20 z-10 border-b border-white/10">
                    <div className="flex items-center justify-between px-6 py-4">
                        {/* Mobile menu button */}
                        <button
                            onClick={() => setSidebarOpen(true)}
                            className="lg:hidden text-executive-400 hover:text-executive-primary"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        {/* Search bar (placeholder) */}
                        <div className="flex-1 max-w-2xl mx-4">
                            <input
                                type="text"
                                placeholder="Search users, listings, or actions..."
                                className="w-full px-4 py-2 bg-executive-950 border border-white/10 rounded-lg
                         focus:outline-none focus:ring-1 focus:ring-executive-primary/50 text-white placeholder-executive-600"
                            />
                        </div>

                        {/* Right side icons */}
                        <div className="flex items-center space-x-4">
                            {/* Notifications */}
                            <button className="relative text-executive-400 hover:text-executive-primary transition-colors">
                                <Bell className="w-6 h-6" />
                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 
                               rounded-full text-[10px] text-white flex items-center justify-center border border-executive-900">
                                    3
                                </span>
                            </button>

                            {/* User profile */}
                            <div className="flex items-center space-x-3">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-medium text-white">
                                        {user.first_name || 'Admin'} {user.last_name || 'User'}
                                    </p>
                                    <p className="text-xs text-executive-400 uppercase tracking-wider">
                                        {user.is_superuser ? 'Super User' : 'Moderator'}
                                    </p>
                                </div>
                                <div className="w-10 h-10 bg-executive-primary/20 border border-executive-primary/40 rounded-full flex items-center justify-center">
                                    <User className="w-6 h-6 text-executive-primary" />
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-6 bg-executive-950">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;
