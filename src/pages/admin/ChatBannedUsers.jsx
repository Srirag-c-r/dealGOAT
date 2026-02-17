import React, { useState, useEffect } from 'react';
import {
    Users, Search, RefreshCw, XCircle, CheckCircle, Unlock
} from 'lucide-react';

const ChatBannedUsers = () => {
    const [bannedUsers, setBannedUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchBannedUsers();
    }, []);

    const fetchBannedUsers = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`http://localhost:8000/api/auth/admin/chat-bans/?search=${searchTerm}`, {
                headers: {
                    'Authorization': `Token ${localStorage.getItem('token')}`
                }
            });

            if (!response.ok) throw new Error('Failed to fetch banned users');

            const data = await response.json();
            setBannedUsers(data.users || []);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch banned users:', err);
            setError('Failed to load banned users');
            setLoading(false);
        }
    };

    const handleUnban = async (userId, email) => {
        if (!confirm(`Are you sure you want to unban processing for "${email}"? This will reset their warning count to 0.`)) return;

        try {
            const response = await fetch(`http://localhost:8000/api/auth/admin/chat-bans/${userId}/unban/`, {
                method: 'POST',
                headers: {
                    'Authorization': `Token ${localStorage.getItem('token')}`
                }
            });

            if (!response.ok) throw new Error('Failed to unban user');

            alert(`User ${email} has been unbanned from messaging.`);
            fetchBannedUsers();
        } catch (err) {
            alert('Failed to unban user: ' + err.message);
        }
    };

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchBannedUsers();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);


    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Chat Banned Users</h1>
                    <p className="text-gray-600 mt-1">Manage users banned from messaging due to profanity violations.</p>
                </div>
                <button
                    onClick={fetchBannedUsers}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center space-x-2"
                >
                    <RefreshCw className="w-4 h-4" />
                    <span>Refresh</span>
                </button>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-lg shadow-md p-4">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                        type="text"
                        placeholder="Search by email or name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    />
                </div>
            </div>

            {/* Banned Users Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
                    </div>
                ) : error ? (
                    <div className="p-12 text-center">
                        <XCircle className="w-12 h-12 text-greek-darkRed mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-greek-darkRed mb-2 font-heading">Error Loading Data</h3>
                        <p className="text-greek-marble">{error}</p>
                    </div>
                ) : (
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Warnings
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Joined
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {bannedUsers.length === 0 ? (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center">
                                        <Users className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                                        <p className="text-gray-500 text-lg">No banned users found</p>
                                    </td>
                                </tr>
                            ) : (
                                bannedUsers.map((user) => (
                                    <tr key={user.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10 bg-greek-darkRed/20 rounded-full flex items-center justify-center border border-greek-darkRed/30">
                                                    <span className="text-greek-darkRed font-bold">
                                                        {user.first_name?.[0] || user.email[0].toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {user.first_name} {user.last_name}
                                                    </div>
                                                    <div className="text-sm text-gray-500">{user.email}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-greek-darkRed/20 text-greek-darkRed border border-greek-darkRed/30">
                                                {user.profanity_warning_count} / 3 Warnings
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {new Date(user.date_joined).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                onClick={() => handleUnban(user.id, user.email)}
                                                className="text-greek-gold hover:text-yellow-500 flex items-center justify-end w-full"
                                                title="Unban User"
                                            >
                                                <Unlock className="w-4 h-4 mr-2" />
                                                Unban Chat
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Info Box */}
            <div className="bg-greek-aegean/10 border border-greek-aegean/20 rounded-lg p-4">
                <div className="flex items-start space-x-3">
                    <CheckCircle className="w-5 h-5 text-greek-aegean mt-0.5" />
                    <div>
                        <h4 className="font-medium text-greek-aegean font-heading">Moderation Policy</h4>
                        <p className="text-sm text-blue-800 mt-1">
                            Users are automatically banned from messaging after 3 profanity warnings.
                            Unbanning a user will reset their warning count to 0, giving them a fresh start.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatBannedUsers;
