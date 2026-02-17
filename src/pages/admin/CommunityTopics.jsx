import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Hash, Save, X } from 'lucide-react';
import adminApi from '../../services/adminApi';

const CommunityTopics = () => {
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingTopic, setEditingTopic] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        icon: 'chat'
    });

    useEffect(() => {
        fetchTopics();
    }, []);

    const fetchTopics = async () => {
        try {
            const response = await adminApi.get('/auth/community/topics/');
            setTopics(response.data.results || response.data || []);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch topics:', error);
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingTopic) {
                await adminApi.put(`/auth/community/topics/${editingTopic.id}/`, formData);
            } else {
                await adminApi.post('/auth/community/topics/', formData);
            }
            fetchTopics();
            resetForm();
        } catch (error) {
            console.error('Failed to save topic:', error);
            alert('Failed to save topic. Check console for details.');
        }
    };

    const handleEdit = (topic) => {
        setEditingTopic(topic);
        setFormData({
            name: topic.name,
            description: topic.description || '',
            icon: topic.icon || 'chat'
        });
        setShowForm(true);
    };

    const handleDelete = async (topicId) => {
        if (!window.confirm('Are you sure you want to delete this topic?')) return;
        try {
            await adminApi.delete(`/auth/community/topics/${topicId}/`);
            fetchTopics();
        } catch (error) {
            console.error('Failed to delete topic:', error);
            alert('Failed to delete topic.');
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingTopic(null);
        setFormData({ name: '', description: '', icon: 'chat' });
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Community Topics</h1>
                    <p className="text-gray-500">Manage discussion topics for the community</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="bg-greek-gold text-greek-midnight px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-yellow-500 transition-colors font-heading font-bold shadow-lg shadow-greek-gold/20"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add Topic</span>
                </button>
            </div>

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-bold">
                                {editingTopic ? 'Edit Topic' : 'Add New Topic'}
                            </h2>
                            <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Topic Name
                                </label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-greek-midnight border border-greek-gold/20 rounded-lg px-3 py-2 focus:ring-2 focus:ring-greek-gold focus:border-transparent text-greek-marble placeholder-greek-stone/50"
                                    placeholder="e.g., Hot Deals"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full bg-greek-midnight border border-greek-gold/20 rounded-lg px-3 py-2 focus:ring-2 focus:ring-greek-gold focus:border-transparent text-greek-marble placeholder-greek-stone/50"
                                    placeholder="What is this topic about?"
                                    rows={3}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Icon (Material Symbol name)
                                </label>
                                <input
                                    type="text"
                                    value={formData.icon}
                                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                    className="w-full bg-greek-midnight border border-greek-gold/20 rounded-lg px-3 py-2 focus:ring-2 focus:ring-greek-gold focus:border-transparent text-greek-marble placeholder-greek-stone/50"
                                    placeholder="e.g., chat, star, shopping_cart"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={resetForm}
                                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-greek-gold text-greek-midnight rounded-lg hover:bg-yellow-500 flex items-center space-x-2 font-heading font-bold"
                                >
                                    <Save className="w-4 h-4" />
                                    <span>{editingTopic ? 'Update' : 'Create'}</span>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Topics Table */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Topic</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Slug</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Posts</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {loading ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                    Loading topics...
                                </td>
                            </tr>
                        ) : topics.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                                    No topics yet. Create your first topic!
                                </td>
                            </tr>
                        ) : (
                            topics.map((topic) => (
                                <tr key={topic.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-3">
                                            <div className="w-10 h-10 bg-greek-gold/20 text-greek-gold rounded-lg flex items-center justify-center border border-greek-gold/30">
                                                <Hash className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900">{topic.name}</div>
                                                <div className="text-sm text-gray-500 truncate max-w-xs">
                                                    {topic.description || 'No description'}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600 font-mono text-sm">{topic.slug}</td>
                                    <td className="px-6 py-4 text-gray-600">{topic.post_count || 0}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => handleEdit(topic)}
                                                className="p-2 text-greek-aegean hover:bg-greek-aegean/10 rounded-lg transition-colors"
                                                title="Edit"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(topic.id)}
                                                className="p-2 text-greek-darkRed hover:bg-greek-darkRed/10 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default CommunityTopics;
