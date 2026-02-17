import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { communityService } from '../../services/api';
import {
    ArrowBigUp, ArrowBigDown, MessageSquare, Clock, Share2,
    MoreHorizontal, ArrowLeft, Send
} from 'lucide-react';

const CommentItem = ({ comment, onReply, onVote }) => {
    const [replying, setReplying] = useState(false);
    const [replyContent, setReplyContent] = useState('');

    const handleSubmitReply = async (e) => {
        e.preventDefault();
        await onReply(comment.id, replyContent);
        setReplying(false);
        setReplyContent('');
    };

    return (
        <div className="flex space-x-3 mb-4">
            <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-full bg-executive-primary/10 border border-executive-primary/20 flex items-center justify-center text-executive-primary text-xs font-bold">
                    {comment.author.first_name?.[0]}
                </div>
                <div className="flex flex-col items-center mt-2 space-y-1">
                    <button
                        onClick={() => onVote(comment.id, 'UP')}
                        className={`text-executive-600 hover:text-executive-primary transition-colors ${comment.user_vote === 'UP' && 'text-executive-primary'}`}
                    >
                        <ArrowBigUp className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => onVote(comment.id, 'DOWN')}
                        className={`text-executive-600 hover:text-rose-500 transition-colors ${comment.user_vote === 'DOWN' && 'text-rose-500'}`}
                    >
                        <ArrowBigDown className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <div className="flex-1">
                <div className="bg-executive-800 rounded-xl p-3 border border-white/5">
                    <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-bold text-white">
                            {comment.author.first_name} {comment.author.last_name}
                        </span>
                        <div className="flex items-center space-x-2">
                            <span className={`text-xs ${comment.vote_count > 0 ? 'text-executive-primary' : comment.vote_count < 0 ? 'text-rose-500' : 'text-executive-600'}`}>
                                {comment.vote_count} points
                            </span>
                            <span className="text-xs text-gray-500">
                                {new Date(comment.created_at).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                    <p className="text-executive-400 text-sm">{comment.content}</p>
                </div>

                <div className="flex items-center space-x-4 mt-1 ml-1 text-xs text-executive-600">
                    <button
                        onClick={() => setReplying(!replying)}
                        className="hover:text-white font-medium transition-colors"
                    >
                        Reply
                    </button>
                    <button className="hover:text-white transition-colors">Share</button>
                </div>

                {replying && (
                    <form onSubmit={handleSubmitReply} className="mt-3">
                        <textarea
                            value={replyContent}
                            onChange={(e) => setReplyContent(e.target.value)}
                            placeholder="Write a reply..."
                            className="w-full bg-executive-950 border border-white/10 rounded-lg p-3 text-sm text-executive-200 focus:ring-1 focus:ring-executive-primary focus:border-executive-primary placeholder-executive-600 resize-none transition-all"
                            rows="2"
                            required
                        />
                        <div className="flex justify-end mt-2 space-x-2">
                            <button
                                type="button"
                                onClick={() => setReplying(false)}
                                className="px-3 py-1.5 text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-3 py-1.5 text-xs bg-executive-primary text-white rounded-lg hover:bg-executive-primaryHover transition-all font-medium"
                            >
                                Reply
                            </button>
                        </div>
                    </form>
                )}

                {/* Nested Replies */}
                {comment.replies && comment.replies.length > 0 && (
                    <div className="mt-3 pl-4 border-l-2 border-white/10">
                        {comment.replies.map(reply => (
                            <CommentItem
                                key={reply.id}
                                comment={reply}
                                onReply={onReply}
                                onVote={onVote}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

const PostDetails = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);
    const [commentContent, setCommentContent] = useState('');

    useEffect(() => {
        fetchPost();
    }, [slug]);

    const fetchPost = async () => {
        setLoading(true);
        try {
            const data = await communityService.getPost(slug);
            setPost(data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch post:', error);
            setLoading(false);
        }
    };

    const handleVotePost = async (type) => {
        try {
            await communityService.votePost(post.id, type);
            fetchPost(); // Refresh state
        } catch (error) {
            console.error('Vote failed:', error);
        }
    };

    const handleVoteComment = async (commentId, type) => {
        try {
            await communityService.voteComment(commentId, type);
            fetchPost(); // Refresh state
        } catch (error) {
            console.error('Comment vote failed:', error);
        }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        try {
            await communityService.createComment({
                post: post.id,
                content: commentContent
            });
            setCommentContent('');
            fetchPost();
        } catch (error) {
            console.error('Failed to post comment:', error);
        }
    };

    const handleReply = async (parentId, content) => {
        try {
            await communityService.createComment({
                post: post.id,
                parent: parentId,
                content: content
            });
            fetchPost();
        } catch (error) {
            console.error('Failed to reply:', error);
        }
    };

    if (loading) return <div className="p-8 text-center text-executive-400 animate-pulse">Loading discussion...</div>;
    if (!post) return <div className="p-8 text-center text-executive-400">Post not found</div>;

    return (
        <div className="max-w-4xl mx-auto bg-executive-900 rounded-xl shadow-2xl border border-white/10 overflow-hidden">
            {/* Top Bar */}
            <div className="bg-executive-950/50 px-6 py-4 border-b border-white/10 flex items-center justify-between">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-executive-400 hover:text-white transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-2" />
                    Back to Feed
                </button>
                <div className="flex items-center space-x-2 text-sm text-executive-600">
                    <span className="bg-executive-primary/10 text-executive-primary border border-executive-primary/20 px-2 py-0.5 rounded-full font-medium">
                        {post.topic_slug}
                    </span>
                    <span>•</span>
                    <span>{new Date(post.created_at).toLocaleDateString()}</span>
                </div>
            </div>

            <div className="flex">
                {/* Vote Sidebar */}
                <div className="w-16 bg-executive-950/50 flex flex-col items-center pt-6 space-y-1 border-r border-white/10">
                    <button
                        onClick={() => handleVotePost('UP')}
                        className={`p-2 rounded hover:bg-white/5 transition-colors ${post.user_vote === 'UP' ? 'text-executive-primary' : 'text-executive-600 hover:text-executive-primary'}`}
                    >
                        <ArrowBigUp className={`w-8 h-8 ${post.user_vote === 'UP' && 'fill-current'}`} />
                    </button>
                    <span className={`font-bold text-xl ${post.vote_count > 0 ? 'text-executive-primary' : post.vote_count < 0 ? 'text-rose-500' : 'text-executive-600'}`}>
                        {post.vote_count}
                    </span>
                    <button
                        onClick={() => handleVotePost('DOWN')}
                        className={`p-2 rounded hover:bg-white/5 transition-colors ${post.user_vote === 'DOWN' ? 'text-rose-500' : 'text-executive-600 hover:text-rose-500'}`}
                    >
                        <ArrowBigDown className={`w-8 h-8 ${post.user_vote === 'DOWN' && 'fill-current'}`} />
                    </button>
                </div>

                {/* Main Content */}
                <div className="flex-1 p-6 md:p-8">
                    {/* Author Info */}
                    <div className="flex items-center mb-6">
                        <div className="w-10 h-10 rounded-full bg-executive-primary/10 border border-executive-primary/20 flex items-center justify-center text-executive-primary font-bold text-lg shadow-lg shadow-executive-primary/10">
                            {post.author.first_name?.[0]}
                        </div>
                        <div className="ml-3">
                            <div className="text-sm font-bold text-white">
                                {post.author.first_name} {post.author.last_name}
                            </div>
                            <div className="text-xs text-executive-600">Original Poster</div>
                        </div>
                    </div>

                    <h1 className="text-2xl md:text-3xl font-bold text-white mb-6 leading-tight">
                        {post.title}
                    </h1>

                    {post.image && (
                        <div className="mb-6 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                            <img src={post.image} alt={post.title} className="w-full h-auto max-h-[500px] object-cover" />
                        </div>
                    )}

                    {post.video && (
                        <div className="mb-6 rounded-xl overflow-hidden border border-white/10 shadow-lg">
                            <video controls className="w-full h-auto max-h-[500px]">
                                <source src={post.video} type="video/mp4" />
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    )}

                    <div className="prose max-w-none text-executive-200 mb-8 leading-relaxed">
                        {post.content.split('\n').map((para, i) => (
                            <p key={i} className="mb-4">{para}</p>
                        ))}
                    </div>

                    <div className="flex items-center space-x-6 pt-6 border-t border-white/10 text-executive-600 text-sm">
                        <div className="flex items-center space-x-2">
                            <MessageSquare className="w-5 h-5" />
                            <span className="font-medium">{post.comments ? post.comments.length : 0} Comments</span>
                        </div>
                        <div className="flex items-center space-x-2 cursor-pointer hover:text-white transition-colors">
                            <Share2 className="w-5 h-5" />
                            <span>Share</span>
                        </div>
                        <div className="flex items-center space-x-2 cursor-pointer hover:text-white transition-colors">
                            <MoreHorizontal className="w-5 h-5" />
                            <span>More</span>
                        </div>
                    </div>

                    {/* Comment Section */}
                    <div className="mt-12">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center">
                            Discussion <span className="ml-2 text-xs font-normal text-executive-400 bg-white/5 px-2 py-0.5 rounded-full border border-white/10">{post.comments ? post.comments.length : 0}</span>
                        </h3>

                        {/* Comment Form */}
                        <form onSubmit={handleComment} className="mb-10">
                            <div className="relative group">
                                <div className="absolute -inset-0.5 bg-executive-primary rounded-xl opacity-10 group-hover:opacity-20 transition duration-500 blur"></div>
                                <div className="relative">
                                    <textarea
                                        value={commentContent}
                                        onChange={(e) => setCommentContent(e.target.value)}
                                        placeholder="What are your thoughts?"
                                        className="w-full bg-executive-950 border border-white/10 rounded-xl p-4 h-32 text-white placeholder-executive-600 focus:ring-1 focus:ring-executive-primary focus:border-transparent resize-none transition-all"
                                        required
                                    />
                                    <div className="absolute bottom-3 right-3">
                                        <button
                                            type="submit"
                                            className="bg-executive-primary text-white px-6 py-2 rounded-lg text-sm font-bold hover:bg-executive-primaryHover transition-all flex items-center shadow-lg shadow-executive-primary/20"
                                        >
                                            <Send className="w-4 h-4 mr-2" />
                                            Comment
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </form>

                        {/* Comments List */}
                        <div className="space-y-6">
                            {post.comments && post.comments.length > 0 ? (
                                post.comments.map(comment => (
                                    <CommentItem
                                        key={comment.id}
                                        comment={comment}
                                        onReply={handleReply}
                                        onVote={handleVoteComment}
                                    />
                                ))
                            ) : (
                                <div className="text-center py-12 bg-executive-950/50 rounded-xl border border-dashed border-white/10">
                                    <p className="text-executive-400">No comments yet. Be the first to start the conversation!</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PostDetails;
