"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { MessageCircle, User, Calendar, Edit, Trash2, ArrowLeft } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BASE_URL } from "@/services/baseUrl";

const API_URL = `${BASE_URL}/api/announcement`;

const LoadingSpinner = () => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded-lg w-48 mb-4"></div>
      <div className="h-6 bg-gray-200 rounded-lg w-32 mb-8"></div>
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className={`h-4 bg-gray-200 rounded ${i === 0 ? 'w-full' : i === 1 ? 'w-3/4' : 'w-1/2'}`}></div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ErrorState = ({ error }) => (
  <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center">
    <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md border border-gray-100">
      <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-4xl">⚠️</span>
      </div>
      <h3 className="text-2xl font-bold text-red-600 mb-2">Error Loading Announcement</h3>
      <p className="text-gray-600 mb-6">{error}</p>
      <Link href={`/universities/${params.id}`}  className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition-colors mx-auto">
        <ArrowLeft size={20} />
        Go Home
      </Link>
    </div>
  </div>
);

const CommentSection = ({ announcementId }) => {
  //console.log(announcementId);
  
  const { data: session } = useSession();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(false);

  const fetchComments = async () => {
    try {
      setLoadingComments(true);
      const res = await axios.get(`${BASE_URL}/api/announcementComments/${announcementId}`);
      setComments(res.data.comments);
    } catch (err) {
      console.error("Error loading comments", err);
      toast.error("Failed to load comments");
    } finally {
      setLoadingComments(false);
    }
  };
//console.log(comments);

  const postComment = async () => {
    if (!newComment.trim()) {
      toast.error("Comment cannot be empty");
      return;
    }
    
    if (!session?.accessToken) {
      toast.error("Please sign in to post comments");
      return;
    }

    try {
      const tempComment = {
        id: `temp-${Date.now()}`,
        comment_text: newComment.trim(),
        createdAt: new Date().toISOString(),
        announcement_id: announcementId,
        user_id: session.user.id,
        user: { id: session.user.id, name: session.user.name, email: session.user.email }
      };

      setComments(prev => [tempComment, ...prev]);
      setNewComment("");

      await axios.post(
        `${BASE_URL}/api/announcementComments`,
        { comment_text: newComment.trim(), announcement_id: announcementId },
        { 
          headers: { 
            Authorization: `Bearer ${session.accessToken}`,
            "Content-Type": "application/json"
          }
        }
      );
      
      fetchComments(); // Refresh comments to get the actual saved comment
      toast.success("Comment posted successfully");
    } catch (err) {
      setComments(prev => prev.filter(c => c.id !== tempComment.id));
      setNewComment(newComment);
      toast.error(err.response?.data?.message || "Failed to post comment");
    }
  };

  const deleteComment = async (id) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    
    try {
      await axios.delete(`${BASE_URL}/api/announcementComments/${id}`, {
        headers: { 
          Authorization: `Bearer ${session?.accessToken}`,
          "Content-Type": "application/json"
        }
      });
      setComments(prev => prev.filter(comment => comment.id !== id));
      toast.success("Comment deleted successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete comment");
    }
  };

  useEffect(() => {
    fetchComments();
  }, [announcementId]);

  return (
    <div className="mt-10 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
        <MessageCircle className="text-blue-600" size={20} />
        Comments ({comments.length})
      </h2>
      
      {session ? (
        <div className="mb-6">
          <textarea
            className="w-full border border-gray-300 rounded-lg p-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            rows={3}
            placeholder="Share your thoughts about this announcement..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <button
            onClick={postComment}
            disabled={!newComment.trim()}
            className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Post Comment
          </button>
        </div>
      ) : (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg text-center">
          <p className="text-gray-600 mb-3">Sign in to post a comment</p>
          <Link 
            href="/auth/signin" 
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Sign In
          </Link>
        </div>
      )}

      {loadingComments ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-full"></div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg">
          <MessageCircle className="mx-auto h-10 w-10 text-gray-300 mb-2" />
          <p className="text-gray-500">No comments yet. Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="text-blue-600" size={16} />
                  </div>
                  <span className="font-medium text-gray-800">
                    {comment.author?.name || comment.author?.email || "Anonymous"}
                  </span>
                </div>
                <span className="text-xs text-gray-500">
                  {new Date(comment.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-gray-700 pl-10">{comment.comment_text}</p>
              {session?.user?.id === comment.user_id && (
                <div className="flex justify-end mt-2">
                  <button
                    onClick={() => deleteComment(comment.id)}
                    className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
                  >
                    <Trash2 size={14} />
                    Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function AnnouncementDetailsPage({ params: paramasPromise }) {
  const params = React.use(paramasPromise);
  console.log(params);
  
  const { data: session } = useSession();
  const router = useRouter();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: "",
    summary: "",
    body: "",
    category_id: ""
  });

  const fetchAnnouncement = async () => {
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.accessToken}`,
      };
      const res = await axios.get(`${API_URL}/${params.announcementId}`, { headers });
      setAnnouncement(res.data.article);
      setEditData({
        title: res.data.article.article_title,
        summary: res.data.article.article_summary,
        body: res.data.article.article_body,
        category_id: res.data.article.category_id
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load announcement");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.announcementId && session?.accessToken) {
      fetchAnnouncement();
    }
  }, [params.announcementId, session?.accessToken]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.accessToken}`,
      };
      await axios.delete(`${API_URL}/${params.announcementId}`, { headers });
      toast.success("Announcement deleted successfully");
      router.push(`/universities/${params.id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete announcement");
    }
  };

  const handleUpdate = async () => {
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.accessToken}`,
      };
      const payload = {
        article_title: editData.title,
        article_summary: editData.summary,
        article_body: editData.body,
        category_id: editData.category_id
      };
      await axios.put(`${API_URL}/${params.announcementId}`, payload, { headers });
      toast.success("Announcement updated successfully");
      setIsEditing(false);
      fetchAnnouncement();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update announcement");
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState error={error} />;
  if (!announcement) return <ErrorState error="Announcement not found" />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto p-6">
        <div className="mb-6">
          <Link  
            href={`/universities/${params.id}`} 
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft size={20} />
            Back to Announcements
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          {/* Header with edit/delete controls */}
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3">
              {/* Posted Info */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MessageCircle className="text-blue-600" size={20} />
                  <span>
                    Posted by {announcement?.author?.name || announcement?.author?.email}
                  </span>
                  <span className="text-xs text-gray-500">
                    on {new Date(announcement.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* University and Category */}
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-700">
                  <div className="flex items-center gap-1">
                    <User size={16} className="text-purple-600" />
                    <span>University: <strong>{announcement.university?.university_name}</strong></span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={16} className="text-green-600" />
                    <span>Category: <strong>{announcement.category?.category_name}</strong></span>
                  </div>
                </div>
              </div>

              {/* Edit/Delete Controls */}
              {session?.user?.id === announcement.user_id && (
                <div className="flex gap-2">
                  {!isEditing ? (
                    <>
                      <button
                        onClick={() => setIsEditing(true)}
                        className="h-8 px-3 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 flex items-center gap-1"
                      >
                        <Edit size={14} />
                        Edit
                      </button>
                      <button
                        onClick={handleDelete}
                        className="h-8 px-3 bg-red-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-red-700 flex items-center gap-1"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setIsEditing(false)}
                      className="h-8 px-3 bg-gray-100 border border-transparent rounded-md text-sm font-medium text-gray-700 hover:bg-gray-200 flex items-center gap-1"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            {isEditing ? (
              <div className="space-y-4">
                <input
                  type="text"
                  className="w-full px-4 py-3 text-2xl font-bold border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  value={editData.title}
                  onChange={(e) => setEditData({...editData, title: e.target.value})}
                />
                <textarea
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                  rows={3}
                  placeholder="Summary"
                  value={editData.summary}
                  onChange={(e) => setEditData({...editData, summary: e.target.value})}
                />
                <textarea
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 min-h-[200px]"
                  placeholder="Full content"
                  value={editData.body}
                  onChange={(e) => setEditData({...editData, body: e.target.value})}
                />
                <div className="flex justify-end">
                  <button
                    onClick={handleUpdate}
                    className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{announcement.article_title}</h1>
                <p className="text-lg text-gray-700 mb-6">{announcement.article_summary}</p>
                <div className="prose max-w-none text-gray-700" dangerouslySetInnerHTML={{ __html: announcement.article_body }} />
              </>
            )}
          </div>
        </div>

        {/* Comments Section */}
        <CommentSection announcementId={params.announcementId} />
      </div>
    </div>
  );
}