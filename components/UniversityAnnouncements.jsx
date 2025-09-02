"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { MessageCircle, User, Calendar, Plus, X, Edit } from "lucide-react";
import { useSession, signIn } from "next-auth/react";
import { BASE_URL } from "@/services/baseUrl";
import Link from "next/link";

const API_URL = `${BASE_URL}/api/announcement`;
const CATEGORIES_API_URL = `${BASE_URL}/api/announcementcategories`;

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

const AnnouncementCard = ({ announcement, onEdit, onDelete, session }) => (
  <Link  href={`/universities/${announcement.university_id}/announcements/${announcement.id}`} >
  <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 hover:bg-gray-100 transition-colors mt-3">
    <div className="flex items-start justify-between mb-3">
      {session?.user?.id === announcement.user_id && (
        <div className="flex gap-2">
          <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onEdit(announcement)
              }}
            className="h-8 px-3 bg-white border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            <Edit size={14} />
          </button>
          <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                onDelete(announcement.id)
              }}
            className="h-8 px-3 bg-red-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-red-700"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
    <h4 className="font-medium text-gray-800 text-lg mb-2">{announcement.article_title}</h4>
    <p className="text-gray-700 text-sm mb-3">{announcement.article_summary}</p>
    <div className="text-xs text-gray-500 border-t border-gray-200 pt-2 flex gap-4">
      <div className="flex items-center gap-1">
        <User size={12} className="text-blue-600" />
        <span>{announcement?.author?.name || announcement?.author?.email}</span>
      </div>
      <div className="flex items-center gap-1">
        <Calendar size={12} className="text-blue-600" />
        <span>{new Date(announcement.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
    </div>
    </Link>
);

export default function AnnouncementsSection({ universityId }) {
  console.log(universityId);
  
  const [announcements, setAnnouncements] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ title: "", summary: "", body: "", category_id: "" });
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const { data: session } = useSession();
  const [userId, setUserId] = useState();

  useEffect(() => {
    if (!session) {
      signIn(); // Redirect to login if no session
    } else {
      setUserId(session?.user?.id);
    }
  }, [session]);

  const fetchCategories = async () => {
    if (!session?.accessToken) {
      toast.error("Please log in to fetch categories.");
      return;
    }
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      };
      const res = await axios.get(CATEGORIES_API_URL, { headers });
      setCategories(res.data.categories || []);
      // Set default category_id to the first category if available
      if (res.data.categories.length > 0 && !formData.category_id) {
        setFormData((prev) => ({ ...prev, category_id: res.data.categories[0].id }));
      }
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        signIn();
      } else {
        toast.error("Failed to load categories.");
      }
    }
  };

  const fetchAnnouncements = async () => {
    if (!session?.accessToken) {
      toast.error("Please log in to view announcements.");
      setLoading(false);
      return;
    }
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      };
      const res = await axios.get(`${API_URL}?university_id=${universityId}`, { headers });
      setAnnouncements(res.data.articles || []);
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        signIn();
      } else {
        toast.error("Failed to load announcements.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.accessToken) {
      fetchCategories();
      fetchAnnouncements();
    }
  }, [session]);

  const handleSubmit = async () => {
    if (!userId) {
      toast.error("User not authenticated.");
      return;
    }
    if (!session?.accessToken) {
      toast.error("Please log in to post announcements.");
      return;
    }
    if (!formData.category_id) {
      toast.error("Please select a category.");
      return;
    }
    const payload = {
      article_title: formData.title,
      article_summary: formData.summary,
      article_body: formData.body,
      university_id: universityId,
      category_id: parseInt(formData.category_id),
      user_id: userId,
    };
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      };
      if (editingId) {
        await axios.put(`${API_URL}/${editingId}`, payload, { headers });
        toast.success("Announcement updated");
      } else {
        await axios.post(API_URL, payload, { headers });
        toast.success("Announcement created");
      }
      setFormData({ title: "", summary: "", body: "", category_id: categories[0]?.id || "" });
      setEditingId(null);
      setShowForm(false);
      fetchAnnouncements();
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        signIn();
      } else {
        toast.error("Error saving announcement");
      }
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this announcement?")) return;
    if (!session?.accessToken) {
      toast.error("Please log in to delete announcements.");
      return;
    }
    try {
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.accessToken}`,
      };
      await axios.delete(`${API_URL}/${id}`, { headers });
      toast.success("Deleted successfully");
      fetchAnnouncements();
    } catch (err) {
      if (err.response?.status === 401) {
        toast.error("Session expired. Please log in again.");
        signIn();
      } else {
        toast.error("Error deleting");
      }
    }
  };

  const handleEdit = (announcement) => {
    setFormData({
      title: announcement.article_title,
      summary: announcement.article_summary,
      body: announcement.article_body,
      category_id: announcement.category_id,
    });
    setEditingId(announcement.id);
    setShowForm(true);
  };

  return (
    <SectionCard
      title={`Admission News & Announcements (${announcements.length})`}
      icon={<MessageCircle className="text-orange-600" size={20} />}
      iconBg="bg-orange-100"
    >
      <div className="space-y-6">
        <div className="border-t border-gray-200 pt-6">
          {!showForm ? (
            <button
              onClick={() => setShowForm(true)}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 border-2 border-dashed border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 hover:border-blue-400 hover:text-blue-600 transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Plus size={20} />
              <span className="font-medium text-base">Post New Announcement</span>
            </button>
          ) : (
            <div className="space-y-4 bg-gray-50 rounded-xl p-6 border border-gray-200">
              <div className="flex justify-between items-center">
                <h4 className="font-medium text-gray-800 text-lg">
                  {editingId ? "Edit Announcement" : "Create New Announcement"}
                </h4>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ title: "", summary: "", body: "", category_id: categories[0]?.id || "" });
                    setEditingId(null);
                  }}
                >
                  <X size={20} className="text-gray-500 hover:text-red-500" />
                </button>
                </div>
                <select
                className="w-full border px-3 py-2 rounded-md"
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
              >
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.category_name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>
                    No categories available
                  </option>
                )}
              </select>
              <input
                type="text"
                className="w-full border px-3 py-2 rounded-md"
                placeholder="Title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
              <input
                type="text"
                className="w-full border px-3 py-2 rounded-md"
                placeholder="Summary"
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              />
              <textarea
                className="w-full border px-3 py-2 rounded-md"
                placeholder="Body"
                rows={4}
                value={formData.body}
                onChange={(e) => setFormData({ ...formData, body: e.target.value })}
              />
              
              <div className="flex gap-3">
                <button
                  onClick={handleSubmit}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                  {editingId ? "Update" : "Post"}
                </button>
                <button
                  onClick={() => {
                    setShowForm(false);
                    setFormData({ title: "", summary: "", body: "", category_id: categories[0]?.id || "" });
                    setEditingId(null);
                  }}
                  className="bg-white border px-4 py-2 rounded-md text-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="space-y-4">
          {loading ? (
            <p>Loading announcements...</p>
          ) : announcements.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-2 text-lg font-medium text-gray-800">No announcements yet</h3>
              <p className="mt-1 text-sm text-gray-600">Be the first to post one.</p>
            </div>
          ) : (
            announcements.map((a) => (
              <AnnouncementCard
                key={a.id}
                announcement={a}
                onEdit={handleEdit}
                onDelete={handleDelete}
                session={session}
              />
            ))
          )}
        </div>
      </div>
    </SectionCard>
  );
}