import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { communityService } from '../../services/api';
import { Layers, Type, AlignLeft } from 'lucide-react';

const CreatePost = () => {
    const navigate = useNavigate();
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        topic: '',
        title: '',
        content: ''
    });

    useEffect(() => {
        const fetchTopics = async () => {
            try {
                const data = await communityService.getTopics();
                setTopics(data.results || []);
                if (data.results && data.results.length > 0) {
                    setFormData(prev => ({ ...prev, topic: data.results[0].id }));
                }
            } catch (error) {
                console.error('Failed to load topics:', error);
            }
        };
        fetchTopics();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const data = new FormData();
            data.append('topic', formData.topic);
            data.append('title', formData.title);
            data.append('content', formData.content);
            if (formData.image) data.append('image', formData.image);
            if (formData.video) data.append('video', formData.video);

            await communityService.createPost(data);
            navigate('/community');
        } catch (error) {
            console.error('Failed to create post:', error);
            alert('Failed to create post. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <div className="bg-executive-900 border border-white/10 rounded-xl shadow-2xl overflow-hidden">
                <div className="bg-executive-950/50 px-6 py-6 border-b border-white/10">
                    <h1 className="text-xl font-bold text-white tracking-wide">Create a New Discussion</h1>
                    <p className="text-executive-400 text-sm mt-1">Share your wisdom with the community</p>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Topic Selection */}
                    <div>
                        <label className="block text-sm font-bold text-executive-400 mb-2 flex items-center">
                            <Layers className="w-4 h-4 mr-2 text-executive-primary" />
                            Select Topic
                        </label>
                        <div className="relative">
                            <select
                                value={formData.topic}
                                onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                                className="w-full bg-executive-950 border border-white/10 rounded-lg shadow-sm focus:ring-1 focus:ring-executive-primary focus:border-executive-primary py-3 px-3 text-white appearance-none"
                                required
                            >
                                {topics.map(topic => (
                                    <option key={topic.id} value={topic.id} className="bg-executive-900 text-white">
                                        {topic.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none">
                                <svg className="w-4 h-4 text-executive-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                        </div>
                    </div>

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-bold text-executive-400 mb-2 flex items-center">
                            <Type className="w-4 h-4 mr-2 text-executive-primary" />
                            Title
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            placeholder="What's on your mind?"
                            className="w-full bg-executive-950 border border-white/10 rounded-lg shadow-sm focus:ring-1 focus:ring-executive-primary focus:border-executive-primary py-3 px-3 text-white placeholder-executive-600"
                            required
                            maxLength={300}
                        />
                        <p className="text-xs text-executive-600 mt-1 text-right">
                            {formData.title.length}/300
                        </p>
                    </div>

                    {/* Content */}
                    <div>
                        <label className="block text-sm font-bold text-executive-400 mb-2 flex items-center">
                            <AlignLeft className="w-4 h-4 mr-2 text-executive-primary" />
                            Content
                        </label>
                        <textarea
                            value={formData.content}
                            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                            placeholder="Elaborate on your topic..."
                            rows={8}
                            className="w-full bg-executive-950 border border-white/10 rounded-lg shadow-sm focus:ring-1 focus:ring-executive-primary focus:border-executive-primary py-3 px-3 text-white placeholder-executive-600 resize-none"
                            required
                        />
                    </div>

                    {/* Media Uploads */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Image Upload */}
                        <div>
                            <label className="block text-sm font-bold text-executive-400 mb-2">
                                Upload Image
                            </label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setFormData({ ...formData, image: e.target.files[0] })}
                                className="block w-full text-sm text-executive-400
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-executive-primary/10 file:text-executive-primary
                                file:border file:border-executive-primary/20
                                hover:file:bg-executive-primary/20 cursor-pointer"
                            />
                        </div>

                        {/* Video Upload */}
                        <div>
                            <label className="block text-sm font-bold text-executive-400 mb-2">
                                Upload Video
                            </label>
                            <input
                                type="file"
                                accept="video/*"
                                onChange={(e) => setFormData({ ...formData, video: e.target.files[0] })}
                                className="block w-full text-sm text-executive-400
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-executive-primary/10 file:text-executive-primary
                                file:border file:border-executive-primary/20
                                hover:file:bg-executive-primary/20 cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end space-x-3 pt-6 border-t border-white/10">
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="px-6 py-2.5 text-sm font-medium text-executive-400 hover:text-white hover:bg-executive-800 rounded-lg transition-colors border border-transparent hover:border-white/10"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-8 py-2.5 text-sm font-bold text-white bg-executive-primary rounded-lg hover:bg-executive-primaryHover disabled:opacity-50 flex items-center shadow-lg shadow-executive-primary/20 transition-all"
                        >
                            {loading ? 'Posting...' : 'Post Discussion'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreatePost;
