"use client";
import { useEffect, useState, useRef } from "react";
import { useParams } from "next/navigation";
import { MapPin, Phone, Mail, Globe, Star, User, Calendar, Share2, Bookmark, ArrowLeft } from "lucide-react";
import { useSession } from "next-auth/react";
import axios from "axios";
import toast from "react-hot-toast";
import Link from "next/link";
import { BASE_URL } from "@/services/baseUrl";

export default function CollegePage() {
  const { id } = useParams();
  const { data: session, status } = useSession();
   const [userId, setUserId] = useState(null);
  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [review, setReview] = useState({ rating: 0, comment: "" });
  const [reviews, setReviews] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const fileInputRef = useRef(null);
  const [isSubmitting, setIsSubmitting] = useState(false)

   useEffect(() => {
      if (session?.user?.id) {
        setUserId(session.user.id);
      }
    }, [session]);

useEffect(() => {
  const fetchCollege = async () => {
    try {
      const collegeRes = await axios.get(`${BASE_URL}/api/college`);
      const found = collegeRes.data.colleges.find((c) => c.id.toString() === id);
      setCollege(found);

      // Fetch existing reviews
      const reviewRes = await axios.get(`${BASE_URL}/api/college/${id}/reviews`);
      setReviews(reviewRes.data.reviews || []);

    } catch (error) {
      console.error("Failed to fetch college data:", error);
    } finally {
      setLoading(false);
    }
  };
  if (id) fetchCollege();
}, [id]);

console.log(college);

// Handle review submission
const handleReviewSubmit = async (e) => {
  e.preventDefault();

  if (review.rating < 1 || review.rating > 5 || !review.comment.trim()) {
    toast.error("Please provide a valid rating (1-5) and comment.");
    return;
  }

  if (!userId) {
    toast.error("User identification not found. Please login again.");
    return;
  }

  try {
    const requestData = {
      collegeId: parseInt(id),
      user_id: userId,
      rating: review.rating,
      comment: review.comment.trim(),
    };

    //console.log(requestData);

    const currentAuthToken = session?.accessToken || session?.token;
    const headers = {
      "Content-Type": "application/json",
    };
    if (currentAuthToken) {
      headers["Authorization"] = `Bearer ${currentAuthToken}`;
    }

    const response = await axios.post(
      `${BASE_URL}/api/college/${id}/reviews`,
      requestData,
      {
        withCredentials: true,
        headers,
      }
    );

    if (response.status === 201) {
      setReviews([...reviews, response.data.newReview]);
      setReview({ rating: 0, comment: "" });
      toast.success("Review submitted successfully!");
    } else {
      toast.error("Failed to submit review.");
    }
  } catch (error) {
    console.error("Error submitting review:", error);
    if (error.response?.status === 401) {
      toast.error("Session expired. Please login again.");
      router.push("/auth/login");
    } else {
      toast.error(error.response?.data?.message || "Failed to submit review.");
    }
  }
};

// Handle photo upload/edit
const handlePhotoChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (!file.type.startsWith("image/")) {
      alert("Please upload a valid image file.");
      return;
    }
    setPhoto(file);
    setPreviewUrl(URL.createObjectURL(file));
  }
};

const handlePhotoSubmit = async (e) => {
  e.preventDefault();
  if (!photo) {
    alert("Please select an image to upload.");
    return;
  }

  const formData = new FormData();
  formData.append("photo", photo);

  try {
    const res = await axios.put(
      `${BASE_URL}/api/college/${id}/photo`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      }
    );

    if (res.status === 200) {
      const data = res.data;
      setCollege({ ...college, photo: data.photo });
      setPhoto(null);
      setPreviewUrl(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      alert(`Photo ${college?.photo ? "updated" : "uploaded"} successfully!`);
    } else {
      throw new Error("Failed to upload/edit photo");
    }
  } catch (error) {
    console.error("Error uploading/editing photo:", error);
    alert("Failed to upload/edit photo. Please try again.");
  }
};
  console.log(college);
  

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="max-w-6xl mx-auto p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded-lg w-48 mb-4"></div>
            <div className="h-6 bg-gray-200 rounded-lg w-32 mb-8"></div>
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="space-y-4">
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!college) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl">🏫</span>
          </div>
          <h1 className="text-2xl font-bold text-red-600 mb-2">College Not Found</h1>
          <p className="text-gray-600">The college you're looking for doesn't exist or has been removed.</p>
          <Link href="/courses" passHref>
          <button className="mt-4 flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-full hover:bg-blue-700 transition-colors mx-auto">
            <ArrowLeft size={20} />
            Back to Colleges
            </button>
            </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-8 mb-8 relative">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="p-6 max-w-3xl mx-auto text-center">
          <div className="flex justify-center gap-3 mb-4">
            <div className="flex items-center gap-1 bg-white/20 px-3 py-1 rounded-full">
              <Star className="text-yellow-300" size={16} fill="currentColor" />
              <span className="text-sm font-medium">#{college.ranking}</span>
            </div>
            <div className="bg-white/20 px-3 py-1 rounded-full">
              <span className="text-sm">{college.state?.name}</span>
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3 leading-tight">
            {college.college_name}
          </h1>
          <h2 className="text-xl md:text-2xl text-blue-100 mb-4 font-medium">
            {college.title}
          </h2>
          <p className="text-lg text-blue-50 leading-relaxed">
            {college.summary}
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description Card */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600">📖</span>
                </div>
                About the College
              </h3>
              <div className="prose prose-lg max-w-none">
                <div
    className="text-gray-700 leading-relaxed mb-6"
    dangerouslySetInnerHTML={{ __html: college.full_description }}
  ></div>
                {college.bottom_description && (
                 <div
      className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-xl border-l-4 border-blue-400"
      dangerouslySetInnerHTML={{ __html: college.bottom_description }}
    ></div>
                )}
              </div>
            </div>

            {/* University & Author Info */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
                <h4 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 text-sm">🎓</span>
                  </div>
                  University
                </h4>
                <p className="text-gray-700 font-medium">{college.University?.name}</p>
              </div>
            </div>

            {/* Photo Upload/Edit Section */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600">📷</span>
                </div>
                College Photo
              </h3>
              {college.photo && (
                <div className="mb-4">
                  <img
                    src={`http://localhost:5001${college.photo}`}
                    alt="College"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
              )}
              {previewUrl && (
                <div className="mb-4">
                  <img
                    src={previewUrl}
                    alt="Photo Preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
              )}
              <form onSubmit={handlePhotoSubmit} className="space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handlePhotoChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  {college?.photo ? "Update Photo" : "Upload Photo"}
                </button>
              </form>
            </div>

            {/* Reviews Section */}
            <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">
              <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <span className="text-blue-600">⭐</span>
                </div>
                College Reviews
              </h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4 mb-8">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Rating (1-5)
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        size={24}
                        className={`cursor-pointer ${review.rating >= star ? "text-yellow-400" : "text-gray-300"}`}
                        fill={review.rating >= star ? "currentColor" : "none"}
                        onClick={() => setReview({ ...review, rating: star })}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Your Review
                  </label>
                  <textarea
                    value={review.comment}
                    onChange={(e) => setReview({ ...review, comment: e.target.value })}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    rows="4"
                    placeholder="Write your review here..."
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-4 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Submit Review
                </button>
              </form>
              <div className="space-y-4">
                {reviews.length > 0 ? (
                  reviews.map((r, index) => (
                    <div key={index} className="p-4 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="flex">
                          {[...Array(r.rating)].map((_, i) => (
                            <Star key={i} size={16} className="text-yellow-400" fill="currentColor" />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">by {r.author?.name }</span>
                      </div>
                      <p className="text-gray-700">{r.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-600">No reviews yet. Be the first to share your experience!</p>
                )}
              </div>
            </div>

            
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100 sticky top-6">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Contact Information</h3>
              
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-blue-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Address</p>
                    <p className="text-gray-600 text-sm">
                      {college.address}<br />
                      {college.city.name} - {college.pincode}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <Phone className="text-green-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Phone</p>
                    <p className="text-gray-600 text-sm">{college.phone_numbers}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                    <Mail className="text-red-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Email</p>
                    <p className="text-gray-600 text-sm">{college.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Globe className="text-purple-600" size={20} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Website</p>
                    <a 
                      href={college.website} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 hover:text-blue-700 text-sm underline break-all"
                    >
                      {college.website}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Quick Stats</h4>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Ranking</span>
                  <span className="font-bold text-blue-600">#{college.ranking}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">State</span>
                  <span className="font-medium text-gray-800">{college.state?.name}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}