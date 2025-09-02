"use client"
import { BASE_URL } from '@/services/baseUrl'
import axios from 'axios'
import React, { use, useEffect, useState } from 'react'
import { MessageSquare, ThumbsUp, Share2, BookmarkPlus, Clock } from 'lucide-react'
import { useSession } from "next-auth/react";
import { useRouter } from 'next/navigation'

// Format date to readable format
const formatDate = (dateString) => {
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

function Posts({ params }) {
  const Params = use(params)
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { data: session, status } = useSession();
  const [userId, setUserId] = useState(null);
  
  useEffect(() => {
    if (session?.user?.id) {
      setUserId(session.user.id);
    }
  }, [session]);

  const getAuthHeaders = () => {
    const token = session?.accessToken || session?.token;
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    const fetchPosts = async() => {
      try {
        setLoading(true)
        const headers = getAuthHeaders();

        const res = await axios.get(`${BASE_URL}/api/forums/posts/${Params.id}`, { headers })
        setPost(res.data.post)
        
        try {
          const commentsRes = await axios.get(`${BASE_URL}/api/forums/comments/${Params.id}`, { headers })
          setComments(commentsRes.data.comments || [])
        } catch (commentError) {
          console.error("Error fetching comments:", commentError)
          setComments([])
        }
      }
      catch (error) {
        console.error("Error fetch Post:", error)
        setError("Failed to load post. Please try again later.")
      }
      finally {
        setLoading(false)
      }
    }
    fetchPosts()
  }, [Params.id])

  const handleCommentSubmit = async () => {
  if (!newComment.trim()) return;
  setIsSubmitting(true);

  const headers = getAuthHeaders();

  const optimisticComment = {
    id: `temp-${Date.now()}`,
    content: newComment,
    created_at: new Date().toISOString(),
    author: {
      name: session.user.name,
      id: userId
    },
    isOptimistic: true
  };

  setComments(prev => [...prev, optimisticComment]);
  setNewComment('');

  try {
    const response = await axios.post(`${BASE_URL}/api/forums/comments`, {
      content: newComment,
      post_id: Params.id,
      userId: userId
    }, { headers });

    const realComment = response.data.comment;

    // Replace optimistic with actual
    setComments(prev =>
      [...prev.filter(c => c.id !== optimisticComment.id), realComment]
    );
  } catch (error) {
    console.error("Error submitting comment:", error);
    setComments(prev => prev.filter(c => !c.isOptimistic));
    alert("Failed to post comment. Please try again.");
  } finally {
    setIsSubmitting(false);
  }
};


  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-xl font-medium">Loading post...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-xl font-medium text-red-500">{error}</p>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-xl font-medium">Post not found</p>
      </div>
    )
  }

  return (
    <>
      
    <div className="max-w-7xl mx-auto p-4 md:p-6">
        <div className="bg-white rounded-lg  p-6">
          <div className='bg-blue-100 p-6 rounded-lg'>
        {/* Post Header */}
        <div className="flex items-center mb-4">
          <div className="bg-blue-500 rounded-full w-10 h-10 flex items-center justify-center text-white font-bold mr-3">
            {post.author.name.charAt(0)}
          </div>
          <div className="flex-grow">
            <div className="flex items-center text-sm text-gray-500">
              <span className="font-medium text-gray-700">{post.author.name}</span>
              <span className="mx-2">•</span>
              <span>{formatDate(post.created_at)}</span>
              <span className="mx-2">•</span>
              <span className="bg-gray-100 px-2 py-1 rounded text-xs">{post.category.name}</span>
            </div>
          </div>
        </div>

        {/* Post Content */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-4">{post.title}</h1>
          <div className="prose max-w-none">{post.content}</div>
        </div>
</div>
        {/* Comments Section */}
        <div className="mt-6">
          <h3 className="text-xl font-bold mb-4">
            Comments ({comments.length})
          </h3>

          {/* Comment Input */}
          <div className="mb-6">
            <div className="flex mb-4">
              <div className="bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center text-gray-600 font-bold mr-3">
                {session?.user?.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-grow">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full border rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add a comment..."
                  rows={3}
                  disabled={isSubmitting}
                />
                <div className="mt-2 flex justify-end">
                  <button
                    onClick={handleCommentSubmit}
                    disabled={isSubmitting || !newComment.trim()}
                    className={`px-4 py-2 rounded font-medium ${
                      isSubmitting || !newComment.trim()
                        ? 'bg-gray-300 text-gray-500'
                        : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                  >
                    {isSubmitting ? (
                      <span className="flex items-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Posting...
                      </span>
                    ) : 'Post Comment'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Comments List */}
          {comments.length > 0 ? (
            <div className="space-y-6">
              {comments.map((comment, index) => (
                <div key={comment.id || `comment-${index}`} className="flex">
                  <div className="bg-gray-200 rounded-full w-10 h-10 flex items-center justify-center text-gray-600 font-bold mr-3">
                    {comment.author?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="flex-grow">
                    <div className={`bg-gray-50 rounded-lg p-4 ${comment.isOptimistic ? 'opacity-70' : ''}`}>
                      <div className="flex justify-between items-start mb-1">
                        <h4 className="font-medium">
                          {comment.isOptimistic ? session.user.name : (comment.author?.name || 'Anonymous')}
                        </h4>
                        <span className="text-xs text-gray-500">
                          {comment.isOptimistic ? 'Posting...' : formatDate(comment.created_at)}
                        </span>
                      </div>
                      <p className="text-gray-800">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              No comments yet. Be the first to comment!
            </div>
          )}
        </div>
      </div>
      </div>
      </>
  )
}

export default Posts