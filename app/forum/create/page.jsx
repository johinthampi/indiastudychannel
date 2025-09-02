"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Send, AlertCircle, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import axios from "axios";
import { BASE_URL } from "@/services/baseUrl";

export default function NewThreadPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [userId, setUserId] = useState(null);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    categories_id: ''
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set user ID from session
  useEffect(() => {
    if (session?.user?.id) {
      setUserId(session.user.id);
    }
  }, [session]);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const currentAuthToken = session?.accessToken || session?.token;
        const headers = {};
        
        if (currentAuthToken) {
          headers['Authorization'] = `Bearer ${currentAuthToken}`;
        }
        
        const response = await axios.get(
          `${BASE_URL}/api/forums/categories`,
          { 
            withCredentials: true,
            headers
          }
        );
        setCategories(response.data.categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
        toast.error("Failed to load categories");
      } finally {
        setLoadingCategories(false);
      }
    };

    if (status === "authenticated") {
      fetchCategories();
    } else if (status === "unauthenticated") {
      toast.error("Please login to create a thread");
      router.push("/auth/login");
    }
  }, [router, status, session]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.categories_id) newErrors.categories_id = 'Category is required';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!userId) {
      toast.error("User identification not found. Please login again.");
      return;
    }

    setIsSubmitting(true);
    try {
      const requestData = {
        title: formData.title,
        content: formData.content,
        categories_id: parseInt(formData.categories_id),
        user_id: userId,
      };
      
      const currentAuthToken = session?.accessToken || session?.token;
      const headers = {};
      if (currentAuthToken) {
        headers['Authorization'] = `Bearer ${currentAuthToken}`;
      }
      
      const response = await axios.post(
        `${BASE_URL}/api/forums/posts`,
        requestData,
        { 
          withCredentials: true,
          headers
        }
      );
      
      toast.success("Thread created successfully!");
      router.push("/");
    } catch (error) {
      console.error("Error creating thread:", error);
      if (error.response?.status === 401) {
        toast.error("Session expired. Please login again.");
        router.push("/auth/login");
      } else {
        toast.error(error.response?.data?.err || 'Failed to create thread');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full my-8 px-12">
      <h1 className="text-2xl font-bold mb-6 text-blue-600">
        Start New Thread
      </h1>
      
      <form onSubmit={handleSubmit}>
        {/* Category */}
        <div className="mb-4">
          <label
            htmlFor="categories_id"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Category <span className="text-red-500">*</span>
          </label>
          {loadingCategories ? (
            <div className="animate-pulse h-10 bg-gray-200 rounded-md"></div>
          ) : (
            <>
              <select
                id="categories_id"
                name="categories_id"
                value={formData.categories_id}
                onChange={handleChange}
                className={`w-full px-3 py-2 border ${
                  errors.categories_id ? "border-red-500" : "border-gray-300"
                } rounded-md focus:ring-2 focus:ring-blue-500`}
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
              {errors.categories_id && (
                <p className="text-sm text-red-600 flex items-center mt-1">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  {errors.categories_id}
                </p>
              )}
            </>
          )}
        </div>

        {/* Title */}
        <div className="mb-4">
          <label
            htmlFor="title"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Enter a descriptive title"
            className={`w-full px-3 py-2 border ${
              errors.title ? "border-red-500" : "border-gray-300"
            } rounded-md focus:ring-2 focus:ring-blue-500`}
          />
          {errors.title && (
            <p className="text-sm text-red-600 flex items-center mt-1">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.title}
            </p>
          )}
        </div>

        {/* Content */}
        <div className="mb-6">
          <label
            htmlFor="content"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            Content <span className="text-red-500">*</span>
          </label>
          <textarea
            id="content"
            name="content"
            value={formData.content}
            onChange={handleChange}
            rows="8"
            placeholder="Write your thread content here..."
            className={`w-full px-3 py-2 border ${
              errors.content ? "border-red-500" : "border-gray-300"
            } rounded-md focus:ring-2 focus:ring-blue-500`}
          />
          {errors.content && (
            <p className="text-sm text-red-600 flex items-center mt-1">
              <AlertCircle className="w-4 h-4 mr-1" />
              {errors.content}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => router.push("/forum")}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || loadingCategories}
            className="flex items-center px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Post Thread
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}