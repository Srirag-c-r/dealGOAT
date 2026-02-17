import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Users,
    FileText,
    MessageSquare,
    Settings,
    BarChart3,
    ShieldAlert,
    LogOut,
    Menu,
    X,
    Hash
} from 'lucide-react';

const AdminSidebar = ({ isOpen, setIsOpen }) => {
    const location = useLocation();
    const navigate = useNavigate();

    const menuItems = [
        { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
        { path: '/admin/users', icon: Users, label: 'User Management' },
        { path: '/admin/listings', icon: FileText, label: 'Listing Moderation' },
        { path: '/admin/analytics', icon: BarChart3, label: 'Analytics' },
        { path: '/admin/admins', icon: ShieldAlert, label: 'Admin Management' },
        { path: '/admin/fraud', icon: ShieldAlert, label: 'Fraud Detection' },
        { path: '/admin/messages', icon: MessageSquare, label: 'Messages' },
        { path: '/admin/chat-bans', icon: LogOut, label: 'Chat Bans' },
        { path: '/admin/community-topics', icon: Hash, label: 'Community Topics' },
        { path: '/admin/settings', icon: Settings, label: 'Settings' },
    ];

    const isActive = (path, exact = false) => {
        if (exact) {
            return location.pathname === path;
        }
        return location.pathname.startsWith(path);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`
        fixed top-0 left-0 h-full bg-executive-900 border-r border-white/5 text-executive-400 w-64 z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static
      `}>
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/5 bg-executive-950/50">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-executive-primary rounded-lg flex items-center justify-center shadow-lg shadow-executive-primary/20">
                            <ShieldAlert className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-white">DealGoat</h1>
                            <p className="text-xs text-executive-600">Admin Panel</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="lg:hidden text-executive-600 hover:text-white"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="p-4 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path, item.exact);

                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsOpen(false)}
                                className={`
                  flex items-center space-x-3 px-4 py-3 rounded-lg
                  transition-all duration-200
                  ${active
                                        ? 'bg-executive-primary/10 text-executive-primary border border-executive-primary/20 shadow-lg'
                                        : 'text-executive-400 hover:bg-executive-800 hover:text-white'
                                    }
                `}
                            >
                                <Icon className={`w-5 h-5 ${active ? 'text-executive-primary' : ''}`} />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout Button */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/5 bg-executive-950/50">
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-3 rounded-lg w-full
                     text-rose-400 hover:bg-rose-500/10 hover:text-rose-300
                     transition-all duration-200"
                    >
                        <LogOut className="w-5 h-5" />
                        <span className="font-medium">Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default AdminSidebar;
