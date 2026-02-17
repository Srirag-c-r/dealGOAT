from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import models
from django.db.models import Count, Case, When, Value, IntegerField
from django_filters.rest_framework import DjangoFilterBackend
from .models import Topic, Post, Comment, Vote
from .community_serializers import (
    TopicSerializer, PostSerializer, PostDetailSerializer, 
    CommentSerializer, VoteSerializer
)

class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Allows read for everyone, write only for admins.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class TopicViewSet(viewsets.ModelViewSet):
    """
    List and retrieve community topics.
    Create/Update/Delete restricted to admins.
    """
    queryset = Topic.objects.annotate(post_count=Count('posts'))
    serializer_class = TopicSerializer
    permission_classes = [IsAdminOrReadOnly]


class PostViewSet(viewsets.ModelViewSet):
    """
    CRUD for Community Posts.
    """
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['topic__slug']
    search_fields = ['title', 'content']
    ordering_fields = ['created_at', 'vote_count', 'view_count']
    ordering_fields = ['created_at', 'vote_count', 'view_count']
    ordering = ['-created_at']
    lookup_field = 'slug'

    def get_queryset(self):
        user = self.request.user
        qs = Post.objects.all().select_related('author', 'topic')
        
        # Annotate with vote count
        qs = qs.annotate(
            vote_count=Count(
                Case(When(votes__vote_type='UP', then=1), output_field=IntegerField())
            ) - Count(
                Case(When(votes__vote_type='DOWN', then=1), output_field=IntegerField())
            ),
            comment_count=Count('comments', distinct=True)
        )
        
        # Annotate with user vote if authenticated
        if user.is_authenticated:
            qs = qs.annotate(
                user_vote=Case(
                    When(votes__user=user, then='votes__vote_type'),
                    default=None,
                    output_field=models.CharField()
                )
            )
            
        return qs
        
    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PostDetailSerializer
        return PostSerializer

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # Increment view count
        instance.view_count += 1
        instance.save(update_fields=['view_count'])
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def vote(self, request, pk=None):
        post = self.get_object()
        vote_type = request.data.get('vote_type')
        
        if vote_type not in ['UP', 'DOWN']:
            return Response({'error': 'Invalid vote type'}, status=status.HTTP_400_BAD_REQUEST)
            
        # Update or create vote
        Vote.objects.update_or_create(
            user=request.user,
            post=post,
            defaults={'vote_type': vote_type, 'comment': None}
        )
        
        return Response({'status': 'voted'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def unvote(self, request, pk=None):
        post = self.get_object()
        Vote.objects.filter(user=request.user, post=post).delete()
        return Response({'status': 'unvoted'}, status=status.HTTP_200_OK)


class CommentViewSet(viewsets.ModelViewSet):
    """
    CRUD for Comments.
    """
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        # We generally access comments via the Post detail view, 
        # but this viewset allows direct management and replies.
        user = self.request.user
        qs = Comment.objects.all().select_related('author')
        
        if self.request.query_params.get('post'):
            qs = qs.filter(post_id=self.request.query_params.get('post'))
            
        # Annotate vote count
        qs = qs.annotate(
            vote_count=Count(
                Case(When(votes__vote_type='UP', then=1), output_field=IntegerField())
            ) - Count(
                Case(When(votes__vote_type='DOWN', then=1), output_field=IntegerField())
            )
        )
        
        if user.is_authenticated:
            qs = qs.annotate(
                user_vote=Case(
                    When(votes__user=user, then='votes__vote_type'),
                    default=None,
                    output_field=models.CharField()
                )
            )
            
        return qs

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def vote(self, request, pk=None):
        comment = self.get_object()
        vote_type = request.data.get('vote_type')
        
        if vote_type not in ['UP', 'DOWN']:
            return Response({'error': 'Invalid vote type'}, status=status.HTTP_400_BAD_REQUEST)
            
        Vote.objects.update_or_create(
            user=request.user,
            comment=comment,
            defaults={'vote_type': vote_type, 'post': None}
        )
        return Response({'status': 'voted'}, status=status.HTTP_200_OK)
        
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def unvote(self, request, pk=None):
        comment = self.get_object()
        Vote.objects.filter(user=request.user, comment=comment).delete()
        return Response({'status': 'unvoted'}, status=status.HTTP_200_OK)
