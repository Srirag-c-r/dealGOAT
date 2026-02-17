import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Eye, Play } from 'lucide-react';
import { adminAPI } from '../../services/adminApi';

const ListingModeration = () => {
    const [listings, setListings] = useState([]);
    const [pendingListings, setPendingListings] = useState([]);
    const [flaggedListings, setFlaggedListings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all'); // all, pending, flagged
    const [selectedListing, setSelectedListing] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetchListings();
        fetchPendingListings();
        fetchFlaggedListings();
    }, []);

    const fetchListings = async () => {
        try {
            const response = await adminAPI.getListingList();
            setListings(response.data.listings);
            setLoading(false);
        } catch (err) {
            console.error('Failed to fetch listings:', err);
            setLoading(false);
        }
    };

    const fetchPendingListings = async () => {
        try {
            const response = await adminAPI.getPendingListings();
            setPendingListings(response.data.pending_listings);
        } catch (err) {
            console.error('Failed to fetch pending listings:', err);
        }
    };

    const fetchFlaggedListings = async () => {
        try {
            const response = await adminAPI.getFlaggedListings();
            setFlaggedListings(response.data.flagged_listings);
        } catch (err) {
            console.error('Failed to fetch flagged listings:', err);
        }
    };

    const moderateListing = async (listingId, action) => {
        const notes = prompt(`Enter notes for ${action}:`);
        if (!notes && action !== 'approve') return;

        try {
            await adminAPI.moderateListing(listingId, { action, notes });
            alert(`Listing ${action}d successfully`);
            fetchListings();
            fetchPendingListings();
            fetchFlaggedListings();
            setShowModal(false);
        } catch (err) {
            alert('Failed to moderate listing');
        }
    };

    const runFraudCheck = async () => {
        if (!confirm('Run automated fraud detection on all listings?')) return;

        try {
            const response = await adminAPI.runFraudCheck({});
            alert(response.data.message);
            fetchFlaggedListings();
        } catch (err) {
            alert('Failed to run fraud check');
        }
    };

    const displayListings = activeTab === 'pending' ? pendingListings :
        activeTab === 'flagged' ? flaggedListings : listings;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white">Listing Moderation</h1>
                    <p className="text-executive-400 mt-1">Review and moderate marketplace listings</p>
                </div>
                <button
                    onClick={runFraudCheck}
                    className="flex items-center space-x-2 px-4 py-2 bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-lg shadow-rose-600/20"
                >
                    <Play className="w-5 h-5" />
                    <span>Run Fraud Detection</span>
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-executive-900 border border-white/10 rounded-xl shadow-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-executive-400">Pending Approval</p>
                            <p className="text-3xl font-bold text-amber-500 mt-1">{pendingListings.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
                            <AlertTriangle className="w-6 h-6 text-amber-500" />
                        </div>
                    </div>
                </div>
                <div className="bg-executive-900 border border-white/10 rounded-xl shadow-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-executive-400">Flagged Items</p>
                            <p className="text-3xl font-bold text-rose-500 mt-1">{flaggedListings.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center border border-rose-500/20">
                            <XCircle className="w-6 h-6 text-rose-500" />
                        </div>
                    </div>
                </div>
                <div className="bg-executive-900 border border-white/10 rounded-xl shadow-xl p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-semibold text-executive-400">Total Listings</p>
                            <p className="text-3xl font-bold text-executive-primary mt-1">{listings.length}</p>
                        </div>
                        <div className="w-12 h-12 bg-executive-primary/10 rounded-xl flex items-center justify-center border border-executive-primary/20">
                            <CheckCircle className="w-6 h-6 text-executive-primary" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-executive-900 border border-white/10 rounded-xl shadow-xl">
                <div className="border-b border-white/5">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`py-4 px-1 border-b-2 font-bold text-sm transition-all ${activeTab === 'all'
                                ? 'border-executive-primary text-executive-primary shadow-[0_4px_12px_rgba(59,130,246,0.1)]'
                                : 'border-transparent text-executive-500 hover:text-executive-400 hover:border-white/10'
                                }`}
                        >
                            All Listings ({listings.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('pending')}
                            className={`py-4 px-1 border-b-2 font-bold text-sm transition-all ${activeTab === 'pending'
                                ? 'border-amber-500 text-amber-500 shadow-[0_4px_12px_rgba(245,158,11,0.1)]'
                                : 'border-transparent text-executive-500 hover:text-executive-400 hover:border-white/10'
                                }`}
                        >
                            Pending ({pendingListings.length})
                        </button>
                        <button
                            onClick={() => setActiveTab('flagged')}
                            className={`py-4 px-1 border-b-2 font-bold text-sm transition-all ${activeTab === 'flagged'
                                ? 'border-rose-500 text-rose-500 shadow-[0_4px_12px_rgba(244,63,94,0.1)]'
                                : 'border-transparent text-executive-500 hover:text-executive-400 hover:border-white/10'
                                }`}
                        >
                            Flagged ({flaggedListings.length})
                        </button>
                    </nav>
                </div>

                {/* Listings Table */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-executive-950/50 border-b border-white/5">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Device
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Seller
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Price
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Created
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-semibold text-executive-400 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-transparent divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-12 text-center">
                                        <div className="flex justify-center">
                                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-executive-primary"></div>
                                        </div>
                                    </td>
                                </tr>
                            ) : displayListings.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-executive-500">
                                        No listings found
                                    </td>
                                </tr>
                            ) : (
                                displayListings.map((listing) => (
                                    <tr key={listing.id || listing.listing_id} className="hover:bg-executive-950/30 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-white">
                                                {listing.device_type || 'Unknown'}
                                            </div>
                                            {listing.city && (
                                                <div className="text-sm text-executive-500">{listing.city}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-executive-200">
                                                {listing.seller?.email || listing.seller_email || 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-white">
                                                ₹{listing.expected_price?.toLocaleString() || 0}
                                            </div>
                                            {listing.price_deviation && (
                                                <div className={`text-xs ${listing.price_deviation < -20 ? 'text-rose-500' : 'text-executive-500'}`}>
                                                    {listing.price_deviation > 0 ? '+' : ''}{listing.price_deviation.toFixed(1)}% vs predicted
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {listing.moderation_status === 'pending' || listing.status === 'pending' ? (
                                                <span className="px-2 py-1 text-xs font-bold rounded-full bg-amber-500/10 text-amber-500 border border-amber-500/20">
                                                    Pending
                                                </span>
                                            ) : listing.moderation_status === 'approved' ? (
                                                <span className="px-2 py-1 text-xs font-bold rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                                    Approved
                                                </span>
                                            ) : listing.moderation_status === 'flagged' || listing.flag_reason ? (
                                                <span className="px-2 py-1 text-xs font-bold rounded-full bg-rose-500/10 text-rose-500 border border-rose-500/20">
                                                    Flagged
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 text-xs font-bold rounded-full bg-executive-800 text-executive-400 border border-white/5">
                                                    {listing.moderation_status || listing.status || 'Unknown'}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-executive-500">
                                            {new Date(listing.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                            <button
                                                onClick={() => {
                                                    setSelectedListing(listing);
                                                    setShowModal(true);
                                                }}
                                                className="text-executive-primary hover:text-executive-primaryHover transition-colors"
                                            >
                                                <Eye className="w-5 h-5" />
                                            </button>
                                            {(listing.moderation_status === 'pending' || !listing.moderation_status) && (
                                                <>
                                                    <button
                                                        onClick={() => moderateListing(listing.id || listing.listing_id, 'approve')}
                                                        className="text-emerald-500 hover:text-emerald-400 transition-colors"
                                                    >
                                                        <CheckCircle className="w-5 h-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => moderateListing(listing.id || listing.listing_id, 'reject')}
                                                        className="text-rose-500 hover:text-rose-400 transition-colors"
                                                    >
                                                        <XCircle className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Listing Details Modal */}
            {showModal && selectedListing && (
                <div className="fixed inset-0 bg-executive-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-executive-900 border border-white/10 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                                <h2 className="text-2xl font-bold text-white">Listing Details</h2>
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
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Device Type</label>
                                        <p className="text-white font-semibold mt-1 capitalize">{selectedListing.device_type}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Expected Price</label>
                                        <p className="text-white font-semibold mt-1">₹{selectedListing.expected_price?.toLocaleString()}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Predicted Price</label>
                                        <p className="text-white font-semibold mt-1">₹{selectedListing.predicted_price?.toLocaleString() || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-executive-500 uppercase tracking-wider">Price Deviation</label>
                                        <p className={`mt-1 font-bold ${selectedListing.price_deviation < -20 ? 'text-rose-500' : 'text-white'}`}>
                                            {selectedListing.price_deviation?.toFixed(1)}%
                                        </p>
                                    </div>
                                </div>

                                {selectedListing.flag_reason && (
                                    <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-6">
                                        <h3 className="font-bold text-rose-500 mb-2">Flag Reason</h3>
                                        <p className="text-white text-sm">
                                            {selectedListing.flag_reason}
                                        </p>
                                        {selectedListing.description && (
                                            <p className="text-executive-400 text-xs mt-3 italic">"{selectedListing.description}"</p>
                                        )}
                                    </div>
                                )}

                                <div className="flex space-x-3 pt-6 border-t border-white/5">
                                    <button
                                        onClick={() => moderateListing(selectedListing.id || selectedListing.listing_id, 'approve')}
                                        className="flex-1 px-4 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-lg shadow-emerald-500/20 transition-all"
                                    >
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => moderateListing(selectedListing.id || selectedListing.listing_id, 'reject')}
                                        className="flex-1 px-4 py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-500/20 transition-all"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => setShowModal(false)}
                                        className="flex-1 px-4 py-3 bg-executive-800 hover:bg-executive-700 text-white rounded-xl font-bold transition-all border border-white/5"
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

export default ListingModeration;
