import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, Ban, CheckCircle, XCircle } from 'lucide-react';
import { adminAPI } from '../../services/adminApi';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [verifiedFilter, setVerifiedFilter] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, [page, statusFilter, verifiedFilter]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const params = {
                page,
                ...(search && { search }),
                ...(statusFilter && { status: statusFilter }),
                ...(verifiedFilter && { verified: verifiedFilter }),
            };

            const response = await adminAPI.getUserList(params);

            setUsers(response.data.users);
            setTotalPages(response.data.pagination.total_pages);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch users:', err);
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setPage(1);
        fetchUsers();
    };

    const viewUserDetails = async (userId) => {
        try {
            const response = await adminAPI.getUserDetails(userId);
            setSelectedUser(response.data);
            setShowModal(true);
        } catch (err) {
            console.error('Failed to fetch user details:', err);
        }
    };

    const suspendUser = async (userId, action) => {
        const reason = prompt(action === 'suspend' ? 'Enter suspension reason:' : '');
        if (action === 'suspend' && !reason) return;

        try {
            await adminAPI.suspendUser(userId, { action, reason });
            alert(`User ${action === 'suspend' ? 'suspended' : 'unsuspended'} successfully`);
            fetchUsers();
            setShowModal(false);
        } catch (err) {
            alert('Failed to update user status');
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white">User Management</h1>
                <p className="text-executive-400 mt-1">Manage and monitor all users</p>
            </div>

            {/* Filters */}
            <div className="bg-executive-900 border border-white/10 rounded-lg shadow-xl p-6">
                <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                                type="text"
                                placeholder="Search by email or name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-executive-950 border border-white/10 rounded-lg focus:ring-1 focus:ring-executive-primary text-white placeholder-executive-600"
                            />
                        </div>
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2 bg-executive-950 border border-white/10 rounded-lg focus:ring-1 focus:ring-executive-primary text-white"
                    >
                        <option value="" className="bg-executive-900">All Status</option>
                        <option value="active" className="bg-executive-900">Active</option>
                        <option value="suspended" className="bg-executive-900">Suspended</option>
                    </select>
                    <select
                        value={verifiedFilter}
                        onChange={(e) => setVerifiedFilter(e.target.value)}
                        className="px-4 py-2 bg-executive-950 border border-white/10 rounded-lg focus:ring-1 focus:ring-executive-primary text-white"
                    >
                        <option value="" className="bg-executive-900">All Verification</option>
                        <option value="true" className="bg-executive-900">Verified</option>
                        <option value="false" className="bg-executive-900">Unverified</option>
                    </select>
                    <button
                        type="submit"
                        className="px-6 py-2 bg-executive-primary text-white rounded-lg hover:bg-executive-primaryHover transition-colors shadow-lg shadow-executive-primary/20"
                    >
                        Search
                    </button>
                </form>
            </div>

            {/* Users Table */}
            <div className="bg-executive-900 border border-white/10 rounded-lg shadow-xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-executive-950/50 border-b border-white/5">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    User
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Joined
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-transparent divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center">
                                        <div className="flex justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-executive-primary"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-executive-500">
                                        No users found
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => (
                                    <tr key={user.id} className="hover:bg-executive-950/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="w-10 h-10 bg-executive-primary/20 border border-executive-primary/30 rounded-full flex items-center justify-center text-executive-primary font-bold shadow-sm shadow-black/20">
                                                    {user.first_name?.[0] || user.email[0].toUpperCase()}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-semibold text-white">
                                                        {user.first_name} {user.last_name}
                                                    </div>
                                                    <div className="text-sm text-executive-500">{user.location || 'N/A'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-executive-200">{user.email}</div>
                                            <div className="text-sm text-executive-500">
                                                {user.email_verified ? (
                                                    <span className="text-emerald-500 flex items-center">
                                                        <CheckCircle className="w-4 h-4 mr-1" /> Verified
                                                    </span>
                                                ) : (
                                                    <span className="text-amber-500 flex items-center">
                                                        <XCircle className="w-4 h-4 mr-1" /> Unverified
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {user.is_suspended ? (
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                                                    Suspended
                                                </span>
                                            ) : user.is_active ? (
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full bg-executive-800 text-executive-400 border border-white/5">
                                                    Inactive
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-executive-500">
                                            {new Date(user.date_joined).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                                            <button
                                                onClick={() => viewUserDetails(user.id)}
                                                className="text-executive-primary hover:text-executive-primaryHover transition-colors"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>
                                            <button
                                                onClick={() => suspendUser(user.id, user.is_suspended ? 'unsuspend' : 'suspend')}
                                                className={user.is_suspended ? 'text-emerald-500 hover:text-emerald-400 trasition-colors' : 'text-rose-500 hover:text-rose-400 transition-colors'}
                                            >
                                                <Ban className="w-5 h-5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="bg-executive-950/50 px-6 py-4 flex items-center justify-between border-t border-white/5">
                    <div className="text-sm text-executive-500">
                        Page <span className="text-white font-semibold">{page}</span> of <span className="text-white font-semibold">{totalPages}</span>
                    </div>
                    <div className="flex space-x-2">
                        <button
                            onClick={() => setPage(Math.max(1, page - 1))}
                            disabled={page === 1}
                            className="px-4 py-2 bg-executive-900 border border-white/10 text-executive-400 rounded-lg hover:bg-executive-800 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPage(Math.min(totalPages, page + 1))}
                            disabled={page === totalPages}
                            className="px-4 py-2 bg-executive-900 border border-white/10 text-executive-400 rounded-lg hover:bg-executive-800 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* User Details Modal */}
            {showModal && selectedUser && (
                <div className="fixed inset-0 bg-executive-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-executive-900 border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                                <h2 className="text-2xl font-bold text-white">User Details</h2>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="text-executive-400 hover:text-white transition-colors"
                                >
                                    <XCircle className="w-8 h-8" />
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="grid grid-cols-2 gap-6 bg-executive-950/50 p-6 rounded-xl border border-white/5">
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Email</label>
                                        <p className="text-white font-medium mt-1">{selectedUser.email}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Name</label>
                                        <p className="text-white font-medium mt-1">{selectedUser.first_name} {selectedUser.last_name}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Phone</label>
                                        <p className="text-white font-medium mt-1">{selectedUser.phone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Location</label>
                                        <p className="text-white font-medium mt-1">{selectedUser.location || 'N/A'}</p>
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <h3 className="font-bold text-white mb-4 flex items-center">
                                        <span className="w-1 h-4 bg-executive-primary rounded-full mr-2"></span>
                                        Activity Overview
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        <div className="bg-executive-950 p-4 rounded-xl border border-white/5">
                                            <p className="text-xs font-bold text-executive-500 uppercase tracking-wider">Predictions</p>
                                            <p className="text-2xl font-bold text-executive-primary mt-1">
                                                {selectedUser.activity?.total_predictions || 0}
                                            </p>
                                        </div>
                                        <div className="bg-executive-950 p-4 rounded-xl border border-white/5">
                                            <p className="text-xs font-bold text-executive-500 uppercase tracking-wider">Listings</p>
                                            <p className="text-2xl font-bold text-amber-500 mt-1">
                                                {selectedUser.activity?.listings || 0}
                                            </p>
                                        </div>
                                        <div className="bg-executive-950 p-4 rounded-xl border border-white/5">
                                            <p className="text-xs font-bold text-executive-500 uppercase tracking-wider">Chats</p>
                                            <p className="text-2xl font-bold text-violet-500 mt-1">
                                                {selectedUser.activity?.conversations || 0}
                                            </p>
                                        </div>
                                        <div className="bg-executive-950 p-4 rounded-xl border border-white/5">
                                            <p className="text-xs font-bold text-executive-500 uppercase tracking-wider">Queries</p>
                                            <p className="text-2xl font-bold text-emerald-500 mt-1">
                                                {selectedUser.activity?.recommendation_queries || 0}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {selectedUser.is_suspended && (
                                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-6">
                                        <h3 className="font-bold text-rose-500 mb-2">Suspension Details</h3>
                                        <p className="text-white text-sm">{selectedUser.suspension_reason}</p>
                                        <p className="text-xs text-rose-500/70 mt-3 font-medium">
                                            Suspended on: {new Date(selectedUser.suspended_at).toLocaleString()}
                                        </p>
                                    </div>
                                )}

                                <div className="flex space-x-3 pt-6 border-t border-white/5">
                                    <button
                                        onClick={() => suspendUser(selectedUser.id, selectedUser.is_suspended ? 'unsuspend' : 'suspend')}
                                        className={`flex-1 px-4 py-3 rounded-xl font-bold transition-all shadow-lg ${selectedUser.is_suspended
                                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-emerald-500/20'
                                            : 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/20'
                                            }`}
                                    >
                                        {selectedUser.is_suspended ? 'Unsuspend User' : 'Suspend User'}
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-4 py-3 bg-executive-800 hover:bg-executive-700 rounded-xl font-bold text-white transition-all border border-white/5"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserManagement;
