import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    MessageSquare, TrendingUp, HelpCircle, ShoppingBag,
    Plus, Search, Hash
} from 'lucide-react';
import { communityService } from '../../services/api';
import UserNavbar from '../../components/UserNavbar';


const CommunityLayout = () => {
    const [user, setUser] = useState(null);
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const userData = localStorage.getItem('user');
        if (userData) {
            setUser(JSON.parse(userData));
        }
        fetchTopics();
    }, []);

    const fetchTopics = async () => {
        try {
            const data = await communityService.getTopics();
            setTopics(data.results || []);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch topics:', error);
            setLoading(false);
        }
    };

    const navItems = [
        { path: '/community', icon: MessageSquare, label: 'All Discussions', exact: true },
        { path: '/community/popular', icon: TrendingUp, label: 'Popular' },
    ];

    return (
        <div className="min-h-screen bg-executive-950 pb-12 relative overflow-hidden">
            <UserNavbar user={user} />
            <div className="pt-20">
                {/* Background Effects */}
                <div className="fixed top-20 left-10 w-72 h-72 bg-executive-primary/5 rounded-full blur-[100px] pointer-events-none" />
                <div className="fixed bottom-20 right-10 w-96 h-96 bg-slate-800/10 rounded-full blur-[120px] pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="flex flex-col md:flex-row gap-6">
                        {/* Sidebar */}
                        <div className="w-full md:w-64 flex-shrink-0">
                            <div className="bg-executive-900 border border-white/10 rounded-xl p-4 sticky top-24 shadow-xl">
                                <button
                                    onClick={() => navigate('/community/create')}
                                    className="w-full mb-6 bg-executive-primary text-white px-4 py-3 rounded-lg font-bold hover:bg-executive-primaryHover transition-all flex items-center justify-center space-x-2 shadow-lg shadow-executive-primary/20"
                                >
                                    <Plus className="w-5 h-5" />
                                    <span>New Post</span>
                                </button>

                                <nav className="space-y-1 mb-8">
                                    <h3 className="px-3 text-xs font-semibold text-primary-grey uppercase tracking-wider mb-3">
                                        Feeds
                                    </h3>
                                    {navItems.map((item) => (
                                        <NavLink
                                            key={item.path}
                                            to={item.path}
                                            end={item.exact}
                                            className={({ isActive }) =>
                                                `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${isActive
                                                    ? 'bg-executive-primary/10 text-white border border-executive-primary/20'
                                                    : 'text-executive-400 hover:bg-executive-800 hover:text-white'
                                                }`
                                            }
                                        >
                                            <item.icon className="w-5 h-5 mr-3" />
                                            {item.label}
                                        </NavLink>
                                    ))}
                                </nav>

                                <nav className="space-y-1">
                                    <h3 className="px-3 text-xs font-semibold text-primary-grey uppercase tracking-wider mb-3">
                                        Topics
                                    </h3>
                                    {loading ? (
                                        <div className="px-3 py-2 text-sm text-executive-600 animate-pulse">Loading topics...</div>
                                    ) : (
                                        topics.map((topic) => (
                                            <NavLink
                                                key={topic.id}
                                                to={`/community/topic/${topic.slug}`}
                                                className={({ isActive }) =>
                                                    `flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-all ${isActive
                                                        ? 'bg-executive-primary/10 text-white border border-executive-primary/20'
                                                        : 'text-executive-400 hover:bg-executive-800 hover:text-white'
                                                    }`
                                                }
                                            >
                                                <Hash className="w-4 h-4 mr-3 opacity-50" />
                                                {topic.name}
                                            </NavLink>
                                        ))
                                    )}
                                </nav>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="flex-1">
                            <Outlet />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CommunityLayout;
