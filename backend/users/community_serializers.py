from rest_framework import serializers
from .models import Topic, Post, Comment, Vote, User

class UserMinimalSerializer(serializers.ModelSerializer):
    """Minimal user info for author fields"""
    class Meta:
        model = User
        fields = ['id', 'email', 'first_name', 'last_name', 'profile_picture']

class TopicSerializer(serializers.ModelSerializer):
    post_count = serializers.IntegerField(read_only=True)
    
    class Meta:
        model = Topic
        fields = ['id', 'name', 'slug', 'description', 'icon', 'created_at', 'post_count']
        read_only_fields = ['slug', 'created_at']

class VoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = ['id', 'vote_type', 'created_at']

class CommentSerializer(serializers.ModelSerializer):
    author = UserMinimalSerializer(read_only=True)
    vote_count = serializers.IntegerField(read_only=True)
    user_vote = serializers.CharField(read_only=True) # 'UP', 'DOWN', or None
    replies = serializers.SerializerMethodField()
    
    class Meta:
        model = Comment
        fields = [
            'id', 'post', 'author', 'content', 'created_at', 'updated_at', 
            'vote_count', 'user_vote', 'parent', 'replies'
        ]
        read_only_fields = ['created_at', 'updated_at', 'author']

    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True, context=self.context).data
        return []

class PostSerializer(serializers.ModelSerializer):
    author = UserMinimalSerializer(read_only=True)
    topic_slug = serializers.CharField(source='topic.slug', read_only=True)
    vote_count = serializers.IntegerField(read_only=True)
    comment_count = serializers.IntegerField(read_only=True)
    user_vote = serializers.CharField(read_only=True) # 'UP', 'DOWN', or None
    
    class Meta:
        model = Post
        fields = [
            'id', 'topic', 'topic_slug', 'author', 'title', 'slug', 'content', 
            'image', 'video',
            'view_count', 'created_at', 'updated_at',
            'vote_count', 'comment_count', 'user_vote'
        ]
        read_only_fields = ['slug', 'view_count', 'created_at', 'updated_at', 'author']

class PostDetailSerializer(PostSerializer):
    """Detailed post view with comments included"""
    comments = serializers.SerializerMethodField()
    
    class Meta(PostSerializer.Meta):
        fields = PostSerializer.Meta.fields + ['comments']
        
    def get_comments(self, obj):
        # Only fetch top-level comments, replies are nested
        comments = obj.comments.filter(parent__isnull=True).order_by('created_at')
        return CommentSerializer(comments, many=True, context=self.context).data
