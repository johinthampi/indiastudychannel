"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  MapPin, Building, GraduationCap, BookOpen, Globe, Phone, Mail, Star,
  ArrowLeft, MessageCircle, User, Edit, Trash2
} from "lucide-react";
import axios from "axios";
import { BASE_URL } from "@/services/baseUrl";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import AnnouncementsSection from "@/components/UniversityAnnouncements";

// Reusable Components
const LoadingSpinner = () => (
  <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
    <div className="max-w-6xl mx-auto p-6">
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
  </div>
);

const ErrorState = ({ error, onBack }) => (
  <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center">
    <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md border border-gray-100">
      <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-4xl">⚠️</span>
      </div>
      <h3 className="text-2xl font-bold text-red-600 mb-2">Error Loading University</h3>
      <p className="text-gray-600 mb-6">{error}</p>
      <button onClick={onBack} className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition-colors mx-auto">
        <ArrowLeft size={20} />
        Go Back
      </button>
    </div>
  </div>
);

const NotFoundState = () => (
  <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center">
    <div className="text-center bg-white p-8 rounded-2xl shadow-xl max-w-md border border-gray-100">
      <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <GraduationCap className="h-12 w-12 text-gray-400" />
      </div>
      <h3 className="text-2xl font-bold text-gray-700 mb-2">University Not Found</h3>
      <p className="text-gray-600 mb-6">The university you're looking for doesn't exist or has been removed.</p>
      <Link href="/courses/universities" className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition-colors mx-auto">
        <ArrowLeft size={20} />
        Browse Universities
      </Link>
    </div>
  </div>
);

const SectionCard = ({ title, icon, iconBg, children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-xl p-8 border border-gray-100 ${className}`}>
    <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
      <div className={`w-8 h-8 ${iconBg} rounded-lg flex items-center justify-center`}>
        {icon}
      </div>
      {title}
    </h3>
    {children}
  </div>
);

const ContactItem = ({ icon, iconBg, title, value, isLink = false }) => (
  <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
    <div className={`w-10 h-10 ${iconBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
      {icon}
    </div>
    <div>
      <p className="font-medium text-gray-800">{title}</p>
      {isLink ? (
        <a href={value} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700 text-sm underline break-all">
          {value}
        </a>
      ) : (
        <p className="text-gray-600 text-sm">{value}</p>
      )}
    </div>
  </div>
);

const Comment = ({ comment, session, onEdit, onDelete, editingId, editingText, setEditingText, setEditingId }) => (
  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
    <div className="flex justify-between items-start mb-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
          <User className="text-blue-600" size={16} />
        </div>
        <span className="text-sm font-medium text-gray-800">{comment.author?.name || "Anonymous"}</span>
        <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleDateString()}</span>
      </div>
      {session?.user?.id === comment.user_id && (
        <div className="flex gap-2">
          <button onClick={() => { setEditingId(comment.id); setEditingText(comment.content); }} className="h-8 px-3 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Edit size={14} />
          </button>
          <button onClick={() => onDelete(comment.id)} className="h-8 px-3 bg-red-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-red-700">
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
    {editingId === comment.id ? (
      <div className="space-y-3">
        <textarea value={editingText} onChange={(e) => setEditingText(e.target.value)} className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-20" />
        <div className="flex gap-2">
          <button onClick={() => onEdit(comment.id)} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">Save</button>
          <button onClick={() => { setEditingId(null); setEditingText(""); }} className="inline-flex justify-center py-2 px-4 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
        </div>
      </div>
    ) : (
      <p className="text-gray-700 text-sm ms-4 leading-relaxed whitespace-pre-line">
        {comment.content}
      </p>
    )}
  </div>
);

// Main Component
const UniversityDetailPage = ({ params: paramsPromise }) => {
  const params = React.use(paramsPromise);
  console.log(params);
  
  const router = useRouter();
  const { data: session } = useSession();
  const fileInputRef = useRef(null);

  // State
  const [university, setUniversity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState("");
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // API Functions
  const fetchUniversity = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${BASE_URL}/api/universities/${params.id}`);
      setUniversity(res.data.university);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    if (!session?.accessToken) return;
    try {
      const res = await axios.get(`${BASE_URL}/api/universitycomments/${params.id}`, {
        headers: { Authorization: `Bearer ${session?.accessToken || session?.token}` },
        withCredentials: true,
      });
      setComments(res.data.comments);
    } catch (err) {
      console.error("Failed to load comments:", err);
      toast.error("Failed to load comments");
    }
  };

  // Event Handlers
  const handlePostComment = async (e) => {
    e?.preventDefault?.();
    if (!session?.user?.id) {
      toast.error("Please sign in to post comments.");
      return router.push("/auth/login");
    }
    if (!newComment.trim()) {
      toast.error("Comment cannot be empty.");
      return;
    }

    const tempComment = {
      id: `temp-${Date.now()}`,
      content: newComment.trim(),
      createdAt: new Date().toISOString(),
      university_id: params.id,
      user_id: session.user.id,
      author: { id: session.user.id, name: session.user.name }
    };

    setComments(prev => [tempComment, ...prev]);
    setNewComment("");

    try {
      const response = await axios.post(`${BASE_URL}/api/universitycomments/`, 
        { content: newComment.trim(), university_id: params.id },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken || session?.token}`
          },
          withCredentials: true
        }
      );
      
      setComments(prev => [response.data.comment, ...prev.filter(c => c.id !== tempComment.id)]);
      toast.success("Comment posted successfully!");
    } catch (error) {
      setComments(prev => prev.filter(c => c.id !== tempComment.id));
      setNewComment(newComment);
      
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        router.push("/auth/login");
      } else {
        toast.error(error.response?.data?.message || "Failed to post comment.");
      }
    }
  };

  const handleEditComment = async (id) => {
    try {
      setComments(prev => prev.map(comment => 
        comment.id === id ? { ...comment, content: editingText.trim() } : comment
      ));

      await axios.put(`${BASE_URL}/api/universitycomments/${id}`,
        { content: editingText.trim() },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session?.accessToken || session?.token}`
          },
          withCredentials: true
        }
      );

      setEditingId(null);
      setEditingText("");
      toast.success("Comment updated successfully!");
    } catch (err) {
      fetchComments();
      console.error("Edit comment error:", err);
      toast.error("Failed to update comment");
    }
  };

  const handleDeleteComment = async (id) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      setComments(prev => prev.filter(comment => comment.id !== id));
      
      await axios.delete(`${BASE_URL}/api/universitycomments/${id}`, {
        headers: { Authorization: `Bearer ${session?.accessToken || session?.token}` },
        withCredentials: true
      });

      toast.success("Comment deleted successfully!");
    } catch (err) {
      fetchComments();
      console.error("Error deleting comment:", err);
      toast.error("Failed to delete comment");
    }
  };

  const handlePhotoSubmit = async (e) => {
    e.preventDefault();
    if (!photo) return;

    try {
      const formData = new FormData();
      formData.append("photo", photo);

      const response = await axios.put(`${BASE_URL}/api/universities/${params.id}/photo`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 200) {
        toast.success("University photo updated successfully");
        setUniversity(prev => ({ ...prev, photo: response.data.photo }));
        setPhoto(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (error) {
      console.error("Error updating photo:", error);
      toast.error("Failed to update photo");
    }
  };

  // Effects
  useEffect(() => {
    fetchUniversity();
  }, [params.id]);

  useEffect(() => {
    if (session?.accessToken && params.id) {
      fetchComments();
    }
  }, [session?.accessToken, params.id]);

  // Render States
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState error={error} onBack={() => router.back()} />;
  if (!university) return <NotFoundState />;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="bg-blue-700 text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-700/30 to-purple-700/30"></div>
        <div className="relative max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12">
            <div className="order-2 lg:order-1 flex-1 text-center lg:text-left">
              <div className="flex flex-wrap justify-center lg:justify-start gap-2 mb-6">
                {university.ranking && (
                  <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                    <Star className="text-yellow-300" size={18} fill="currentColor" />
                    <span className="text-sm font-medium">#{university.ranking} Ranking</span>
                  </div>
                )}
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  <span className="text-sm font-medium">{university.country?.name}</span>
                </div>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight tracking-tight">
                {university.university_name}
              </h1>
              <div className="flex items-center justify-center lg:justify-start text-blue-100 mb-8">
                <MapPin className="h-5 w-5 mr-2 flex-shrink-0" />
                <span className="text-lg md:text-xl">
                  {[university.city?.name, university.State?.name, university.country?.name].filter(Boolean).join(", ")}
                </span>
              </div>
            </div>
            <div className="order-1 lg:order-2 flex-shrink-0">
              <div className="relative group">
                {university.photo ? (
                  <div className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-sm p-1 shadow-2xl border-2 border-white/20 transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl"></div>
                    <img src={`${BASE_URL}${university.photo}`} alt={university.university_name} className="relative z-10 h-48 w-48 sm:h-56 sm:w-56 md:h-64 md:w-64 object-cover rounded-xl" onError={(e) => { e.target.onerror = null; e.target.src = `${BASE_URL}/uploads/default-university.jpg`; }} />
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-2xl bg-white/10 backdrop-blur-sm p-6 shadow-2xl border-2 border-white/20 h-48 w-48 sm:h-56 sm:w-56 md:h-64 md:w-64 flex items-center justify-center">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl"></div>
                    <GraduationCap className="relative z-10 h-20 w-20 text-white/80" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* About Section */}
            <SectionCard title="About the University" icon={<BookOpen className="text-blue-600" size={20} />} iconBg="bg-blue-100">
              <div className="prose prose-lg max-w-none">
                <div className="text-gray-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: university.full_description || "No description available." }} />
              </div>
            </SectionCard>

            {/* Additional sections for bottom_description and summary */}
            {university.bottom_description && (
              <SectionCard title="More Information" icon={<Building className="text-purple-600" size={20} />} iconBg="bg-purple-100">
                <div className="prose prose-lg max-w-none">
                  <div className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border-l-4 border-purple-400" dangerouslySetInnerHTML={{ __html: university.bottom_description }} />
                </div>
              </SectionCard>
            )}

            {university.summary && (
              <SectionCard title="Summary" icon={<Building className="text-green-600" size={20} />} iconBg="bg-green-100">
                <div className="prose prose-lg max-w-none">
                  <div className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border-l-4 border-green-400" dangerouslySetInnerHTML={{ __html: university.summary }} />
                </div>
              </SectionCard>
            )}

            

            {/* Photo Upload */}
            <SectionCard title="University Photo" icon={<span className="text-blue-600">📷</span>} iconBg="bg-blue-100">
              {university.photo && (
                <div className="mb-4">
                  <img src={`${BASE_URL}${university.photo}`} alt="University" className="w-full h-48 object-cover rounded-lg" />
                </div>
              )}
              {previewUrl && (
                <div className="mb-4">
                  <img src={previewUrl} alt="Photo Preview" className="w-full h-48 object-cover rounded-lg" />
                </div>
              )}
              <form onSubmit={handlePhotoSubmit} className="space-y-4">
                <input type="file" accept="image/*" ref={fileInputRef} onChange={(e) => { const file = e.target.files[0]; if (file) { setPhoto(file); setPreviewUrl(URL.createObjectURL(file)); } }} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                <button type="submit" className="w-full bg-blue-600 text-white py-3 px-4 rounded-xl font-medium hover:bg-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
                  {university?.photo ? "Update Photo" : "Upload Photo"}
                </button>
              </form>
            </SectionCard>

            {/* announcements */}
            <AnnouncementsSection universityId={params.id} />

            {/* Comments Section */}
            <SectionCard title={`Updates & Comments (${comments.length})`} icon={<MessageCircle className="text-orange-600" size={20} />} iconBg="bg-orange-100">
              <div className="space-y-4 mb-6">
                {comments.length === 0 ? (
                  <div className="text-center py-8">
                    <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No comments yet! Share your thoughts below.!</p>
                  </div>
                ) : (
                  comments.map((comment) => (
                    <Comment key={comment.id} comment={comment} session={session} onEdit={handleEditComment} onDelete={handleDeleteComment} editingId={editingId} editingText={editingText} setEditingText={setEditingText} setEditingId={setEditingId} />
                  ))
                )}
              </div>

              {/* Comment Form */}
              {session?.user ? (
                <div className="border-t border-gray-200 pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="text-blue-600" size={16} />
                      </div>
                      <span className="text-sm font-medium text-gray-800">{session.user.name || session.user.email}</span>
                    </div>
                    <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="Share your thoughts about this university..." className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 min-h-24" />
                    <button onClick={handlePostComment} disabled={!newComment.trim()} className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed">
                      Sumbit
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t border-gray-200 pt-6">
                  <div className="text-center bg-gray-50 rounded-xl p-6">
                    <MessageCircle className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-600 mb-4">Sign in to join the conversation</p>
                    <Link href="/auth/signin" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 border-gray-300">
                      Sign In
                    </Link>
                  </div>
                </div>
              )}
            </SectionCard>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Contact Information</h3>
              <div className="space-y-4">
                {university.address && <ContactItem icon={<MapPin className="text-blue-600" size={20} />} iconBg="bg-blue-100" title="Address" value={university.address} />}
                {university.phone_numbers && <ContactItem icon={<Phone className="text-green-600" size={20} />} iconBg="bg-green-100" title="Phone" value={university.phone_numbers} />}
                {university.email && <ContactItem icon={<Mail className="text-red-600" size={20} />} iconBg="bg-red-100" title="Email" value={university.email} />}
                {university.website && <ContactItem icon={<Globe className="text-purple-600" size={20} />} iconBg="bg-purple-100" title="Website" value={university.website} isLink={true} />}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Quick Stats</h4>
              <div className="space-y-3">
                {university.ranking && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Ranking</span>
                    <span className="font-bold text-blue-600">#{university.ranking}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Country</span>
                  <span className="font-medium text-gray-800">{university.country?.name}</span>
                </div>
                {university.established_year && (
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Established</span>
                    <span className="font-medium text-gray-800">{university.established_year}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UniversityDetailPage;