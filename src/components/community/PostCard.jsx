import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, ArrowBigUp, ArrowBigDown, Eye, Clock } from 'lucide-react';
import { communityService } from '../../services/api';

const PostCard = ({ post, onVote }) => {
    const navigate = useNavigate();

    const handleVote = async (e, type) => {
        e.stopPropagation();
        try {
            await communityService.votePost(post.id, type);
            if (onVote) onVote(post.id, type);
        } catch (error) {
            console.error('Failed to vote:', error);
        }
    };

    return (
        <div
            onClick={() => navigate(`/community/post/${post.slug}`)}
            className="bg-executive-900 border border-white/10 rounded-xl p-4 mb-4 hover:border-executive-primary/50 hover:bg-executive-800 transition-all duration-300 cursor-pointer group"
        >
            <div className="flex items-start space-x-4">
                {/* Vote Column */}
                <div className="flex flex-col items-center space-y-1 bg-executive-950 p-2 rounded-lg border border-white/5">
                    <button
                        onClick={(e) => handleVote(e, 'UP')}
                        className={`p-1 rounded transition-colors hover:bg-white/10 ${post.user_vote === 'UP' ? 'text-executive-primary' : 'text-executive-600'}`}
                    >
                        <ArrowBigUp className={`w-6 h-6 ${post.user_vote === 'UP' && 'fill-current'}`} />
                    </button>
                    <span className={`font-bold text-sm ${post.user_vote === 'UP' ? 'text-executive-primary' : post.user_vote === 'DOWN' ? 'text-rose-500' : 'text-executive-400'}`}>
                        {post.vote_count}
                    </span>
                    <button
                        onClick={(e) => handleVote(e, 'DOWN')}
                        className={`p-1 rounded transition-colors hover:bg-white/10 ${post.user_vote === 'DOWN' ? 'text-rose-500' : 'text-executive-600'}`}
                    >
                        <ArrowBigDown className={`w-6 h-6 ${post.user_vote === 'DOWN' && 'fill-current'}`} />
                    </button>
                </div>

                {/* Content Column */}
                <div className="flex-1">
                    <div className="flex items-center space-x-2 text-xs text-executive-600 mb-2">
                        {post.topic_obj && (
                            <span className="bg-executive-primary/10 text-executive-primary border border-executive-primary/20 px-2 py-0.5 rounded-full font-medium">
                                {post.topic_slug}
                            </span>
                        )}
                        <span>•</span>
                        <span className="text-executive-400">Posted by {post.author.first_name}</span>
                        <span>•</span>
                        <div className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {new Date(post.created_at).toLocaleDateString()}
                        </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-2 leading-tight group-hover:text-executive-primary transition-colors">
                        {post.title}
                    </h3>

                    {post.image && (
                        <div className="mb-3 rounded-lg overflow-hidden h-48 w-full">
                            <img src={post.image} alt="Post attachment" className="w-full h-full object-cover" />
                        </div>
                    )}

                    <p className="text-executive-400 text-sm line-clamp-3 mb-3 font-light">
                        {post.content}
                    </p>

                    <div className="flex items-center space-x-4 text-executive-600 text-sm">
                        <div className="flex items-center space-x-1 hover:text-white transition-colors px-2 py-1 rounded">
                            <MessageSquare className="w-4 h-4" />
                            <span>{post.comment_count} Comments</span>
                        </div>
                        <div className="flex items-center space-x-1">
                            <Eye className="w-4 h-4" />
                            <span>{post.view_count} Views</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PostCard;
