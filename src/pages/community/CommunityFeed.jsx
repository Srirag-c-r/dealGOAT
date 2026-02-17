import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { communityService } from '../../services/api';
import PostCard from '../../components/community/PostCard';
import { Filter, Flame, Clock } from 'lucide-react';

const CommunityFeed = () => {
    const { topicSlug } = useParams();
    const [searchParams] = useSearchParams();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('new'); // 'new', 'top'

    useEffect(() => {
        fetchPosts();
    }, [topicSlug, filter]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            const filters = {
                ordering: filter === 'new' ? '-created_at' : '-vote_count',
            };

            if (topicSlug) {
                filters.topic__slug = topicSlug;
            }

            const data = await communityService.getPosts(filters);
            setPosts(data.results || []);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch posts:', error);
            setLoading(false);
        }
    };

    const handleVoteUpdate = (postId, type) => {
        setPosts(posts.map(post => {
            if (post.id === postId) {
                // Optimistic update logic could be more complex, 
                // but simpler to just re-fetch or trust parent re-render if state was lifted.
                // For now, let's just re-fetch to be accurate or implement simple counter logic
                const isUp = type === 'UP';
                const isDown = type === 'DOWN';
                const currentVote = post.user_vote;

                let newVote = type;
                let voteChange = 0;

                if (currentVote === type) {
                    // Toggle off? The API might just error or we need an unvote endpoint.
                    // For now assume vote just overwrites.
                }

                // Simple re-fetch for accuracy is safest for MVP
                return post;
            }
            return post;
        }));
        // Actually best to just refetch single post or all
        fetchPosts();
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header / Filters */}
            <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                    <span className="text-executive-primary">#</span>
                    {topicSlug ? topicSlug : 'All Discussions'}
                </h1>

                <div className="flex bg-executive-900 rounded-lg p-1 border border-white/10">
                    <button
                        onClick={() => setFilter('new')}
                        className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${filter === 'new'
                            ? 'bg-executive-primary text-white shadow-lg shadow-executive-primary/20'
                            : 'text-executive-400 hover:bg-executive-800 hover:text-white'
                            }`}
                    >
                        <Clock className="w-4 h-4 mr-2" />
                        New
                    </button>
                    <button
                        onClick={() => setFilter('top')}
                        className={`flex items-center px-4 py-2 rounded-md text-sm font-medium transition-all ${filter === 'top'
                            ? 'bg-executive-primary text-white shadow-lg shadow-executive-primary/20'
                            : 'text-executive-400 hover:bg-executive-800 hover:text-white'
                            }`}
                    >
                        <Flame className="w-4 h-4 mr-2" />
                        Top
                    </button>
                </div>
            </div>

            {/* Posts List */}
            {loading ? (
                <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="bg-executive-900 h-40 rounded-xl border border-white/5 animate-pulse"></div>
                    ))}
                </div>
            ) : posts.length === 0 ? (
                <div className="text-center py-16 bg-executive-900 rounded-xl border border-dashed border-white/10">
                    <p className="text-executive-400 text-lg">No posts found in this feed.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {posts.map(post => (
                        <PostCard
                            key={post.id}
                            post={post}
                            onVote={handleVoteUpdate}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default CommunityFeed;
