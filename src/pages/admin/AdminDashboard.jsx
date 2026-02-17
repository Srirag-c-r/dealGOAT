import React, { useState, useEffect } from 'react';
import StatCard from '../../components/admin/StatCard';
import {
    Users,
    FileText,
    TrendingUp,
    MessageSquare,
    AlertTriangle,
    CheckCircle,
    Clock,
    ShoppingCart
} from 'lucide-react';
import { adminAPI } from '../../services/adminApi';

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    const fetchDashboardStats = async () => {
        try {
            console.log('Fetching dashboard stats...');

            const response = await adminAPI.getDashboardStats();

            console.log('Dashboard stats received:', response.data);
            setStats(response.data);
            setLoading(false);
        } catch (err) {
            console.error('Dashboard stats error:', err);
            console.error('Error response:', err.response);

            let errorMessage = 'Failed to fetch dashboard stats';

            if (err.response) {
                // Server responded with error
                if (err.response.status === 401) {
                    errorMessage = 'Unauthorized. Please logout and login again.';
                } else if (err.response.status === 403) {
                    errorMessage = 'Access forbidden. You need admin privileges.';
                } else if (err.response.data?.error) {
                    errorMessage = err.response.data.error;
                }
            } else if (err.request) {
                // Request made but no response
                errorMessage = 'Cannot connect to server. Make sure backend is running on http://localhost:8000';
            } else {
                // Something else happened
                errorMessage = err.message;
            }

            setError(errorMessage);
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-executive-primary"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-rose-500/10 border border-rose-500/20 rounded-lg p-6">
                <h2 className="text-xl font-bold text-rose-500 mb-2">Error Loading Dashboard</h2>
                <p className="text-executive-400 mb-4">{error}</p>
                <div className="space-y-2 text-sm text-executive-500">
                    <p><strong>Troubleshooting:</strong></p>
                    <ul className="list-disc list-inside space-y-1">
                        <li>Make sure backend server is running: <code className="bg-white/5 px-2 py-1 rounded">python manage.py runserver</code></li>
                        <li>Check if you're logged in with admin account</li>
                        <li>Try logging out and logging in again</li>
                        <li>Open browser console (F12) for more details</li>
                    </ul>
                </div>
                <button
                    onClick={() => {
                        setLoading(true);
                        setError(null);
                        fetchDashboardStats();
                    }}
                    className="mt-4 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-lg shadow-rose-600/20"
                >
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">Dashboard Overview</h1>
                <p className="text-executive-400 mt-1">Welcome back! Here's what's happening with DealGoat.</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Users"
                    value={stats?.users?.total?.toLocaleString() || '0'}
                    change={stats?.users?.new_7d}
                    icon={Users}
                    color="blue"
                    trend="up"
                />
                <StatCard
                    title="Active Listings"
                    value={stats?.listings?.active?.toLocaleString() || '0'}
                    change={stats?.listings?.recent_7d}
                    icon={FileText}
                    color="green"
                    trend="up"
                />
                <StatCard
                    title="Pending Moderation"
                    value={stats?.listings?.pending_moderation?.toLocaleString() || '0'}
                    icon={Clock}
                    color="yellow"
                />
                <StatCard
                    title="Flagged Items"
                    value={stats?.listings?.flagged?.toLocaleString() || '0'}
                    icon={AlertTriangle}
                    color="red"
                />
            </div>

            {/* Secondary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Predictions"
                    value={stats?.predictions?.total?.toLocaleString() || '0'}
                    icon={TrendingUp}
                    color="purple"
                />
                <StatCard
                    title="Active Conversations"
                    value={stats?.messaging?.active_conversations_7d?.toLocaleString() || '0'}
                    icon={MessageSquare}
                    color="indigo"
                />
                <StatCard
                    title="Verified Users"
                    value={stats?.users?.verified?.toLocaleString() || '0'}
                    icon={CheckCircle}
                    color="green"
                />
                <StatCard
                    title="Sold Listings"
                    value={stats?.listings?.sold?.toLocaleString() || '0'}
                    icon={ShoppingCart}
                    color="blue"
                />
            </div>

            {/* Quick Actions & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Quick Actions */}
                <div className="bg-executive-900 border border-white/10 rounded-lg p-6 shadow-xl">
                    <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
                    <div className="space-y-3">
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg transition-colors border border-rose-500/30">
                            <span className="font-medium text-rose-500">Review Pending Listings</span>
                            <span className="bg-rose-500 text-white px-3 py-1 rounded-full text-sm shadow-sm shadow-rose-500/20">
                                {stats?.listings?.pending_moderation || 0}
                            </span>
                        </button>
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-amber-500/10 hover:bg-amber-500/20 rounded-lg transition-colors border border-amber-500/30">
                            <span className="font-medium text-amber-500">Check Flagged Items</span>
                            <span className="bg-amber-500 text-white px-3 py-1 rounded-full text-sm shadow-sm shadow-amber-500/20">
                                {stats?.listings?.flagged || 0}
                            </span>
                        </button>
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-executive-primary/10 hover:bg-executive-primary/20 rounded-lg transition-colors border border-executive-primary/30">
                            <span className="font-medium text-executive-primary">Run Fraud Detection</span>
                            <span className="text-executive-primary text-sm">→</span>
                        </button>
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-executive-950 border border-white/10 hover:border-executive-primary/30 rounded-lg transition-colors group">
                            <span className="font-medium text-white group-hover:text-executive-primary transition-colors">Generate Report</span>
                            <span className="text-executive-primary text-sm">→</span>
                        </button>
                    </div>
                </div>

                {/* System Status */}
                <div className="bg-executive-900 border border-white/10 rounded-lg p-6 shadow-xl">
                    <h2 className="text-xl font-bold text-white mb-4">System Status</h2>
                    <div className="space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-executive-primary rounded-full animate-pulse shadow-lg shadow-executive-primary/50"></div>
                                <span className="text-executive-200">API Status</span>
                            </div>
                            <span className="text-executive-primary font-medium">Operational</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-executive-primary rounded-full animate-pulse shadow-lg shadow-executive-primary/50"></div>
                                <span className="text-executive-200">Database</span>
                            </div>
                            <span className="text-executive-primary font-medium">Connected</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-executive-primary rounded-full animate-pulse shadow-lg shadow-executive-primary/50"></div>
                                <span className="text-executive-200">ML Models</span>
                            </div>
                            <span className="text-executive-primary font-medium">Active</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                                <span className="text-executive-200">Fraud Detection</span>
                            </div>
                            <span className="text-amber-500 font-medium">Monitoring</span>
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-white/10">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-executive-400">Admin Actions (7d)</span>
                            <span className="font-bold text-white">
                                {stats?.admin_activity?.actions_7d || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-sm mt-2">
                            <span className="text-executive-400">Verification Rate</span>
                            <span className="font-bold text-white">
                                {stats?.users?.verification_rate || 0}%
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* User & Listing Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* User Stats */}
                <div className="bg-executive-900 border border-white/10 rounded-lg p-6 shadow-xl">
                    <h2 className="text-xl font-bold text-white mb-4">User Statistics</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Active (7 days)</span>
                            <span className="font-bold text-executive-primary">
                                {stats?.users?.active_7d?.toLocaleString() || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Active (30 days)</span>
                            <span className="font-bold text-executive-primary">
                                {stats?.users?.active_30d?.toLocaleString() || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Suspended</span>
                            <span className="font-bold text-rose-500">
                                {stats?.users?.suspended?.toLocaleString() || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">New (7 days)</span>
                            <span className="font-bold text-amber-500">
                                {stats?.users?.new_7d?.toLocaleString() || 0}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Prediction Stats */}
                <div className="bg-executive-900 border border-white/10 rounded-lg p-6 shadow-xl">
                    <h2 className="text-xl font-bold text-white mb-4">Prediction Breakdown</h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Laptop Predictions</span>
                            <span className="font-bold text-white">
                                {stats?.predictions?.laptop?.toLocaleString() || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Smartphone Predictions</span>
                            <span className="font-bold text-white">
                                {stats?.predictions?.smartphone?.toLocaleString() || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Recent (7 days)</span>
                            <span className="font-bold text-amber-500">
                                {stats?.predictions?.recent_7d?.toLocaleString() || 0}
                            </span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-executive-950 rounded-lg">
                            <span className="text-executive-400">Total Queries</span>
                            <span className="font-bold text-executive-primary">
                                {stats?.recommendations?.total_queries?.toLocaleString() || 0}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
