"use client";
import Head from "next/head";
import {
  Search,
  ChevronRight,
  Bookmark,
  Clock,
  Star,
  ThumbsUp,
} from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "@/services/baseUrl";
import { useRouter } from "next/navigation";

// Categories for filtering
const categories = [
  "All Categories",
  // Add more categories as needed
];

export default function CoursesPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState("All Categories");
  const [searchQuery, setSearchQuery] = useState("");
  const [courseStreams, setCourseStreams] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const streamRes = await axios.get(`${BASE_URL}/api/coursestreams`);
        setCourseStreams(streamRes.data.streams);
       
      } catch (error) {
        console.error("API response error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);
  console.log(courseStreams);
  
  const handleStreamClick = (streamId, streamName) => {
     console.log("Navigating to stream:", streamId, streamName);
    router.push(`/courses/streams/${streamId}?name=${encodeURIComponent(streamName)}`);
  };

  const handleGroupClick = (groupId, groupName) => {
console.log("Navigating to group:", groupId, groupName);
    router.push(`/courses/groups/${groupId}?name=${encodeURIComponent(groupName)}`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br via-indigo-50 from-gray-50 to-indigo-200 pb-10">
      {/* Hero Section */}
      <div className="bg-indigo-700 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl font-extrabold sm:text-5xl lg:text-6xl">
                Course Search & College Admissions: 2023 - 2024 Academic Year
              </h1>
              <p className="mt-4 text-xl">
                Are you looking for admissions to professional courses in India
                for the 2023 - 2024 academic year? Find comprehensive guides on
                various professional courses and also learn how to get admission
                to the courses in the universities and courses in India.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="max-w-7xl  mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="relative w-full md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="flex items-center space-x-4">
            <label
              htmlFor="category"
              className="text-sm font-medium text-gray-700"
            >
              Category:
            </label>
            <select
              id="category"
              className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto p-4  bg-white rounded-lg shadow-md ">
        <h1 className="text-2xl font-bold text-center mb-6 text-indigo-800">
          Popular Courses in India
        </h1>

        <div className="flex py-6">
          <button
            type="button"
            className="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2.5 text-center me-2 mb-2"
          >
            1. Bachelor of Arts
          </button>
        </div>

        <h1 className="text-2xl font-bold text-center mb-6 text-indigo-800">
          Streams and Courses
        </h1>

        <div className="flex flex-wrap py-2">
          {loading ? (
            <p>Loading course streams...</p>
          ) : (
            <>
              {courseStreams.map((stream, index) => (
                <div key={stream.id} className="w-full mt-4">
                  <button
                    type="button"
                    onClick={() => handleStreamClick(stream.id, stream.StreamName)}
                    className="text-white bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:bg-gradient-to-br focus:ring-4 focus:outline-none focus:ring-blue-300 dark:focus:ring-blue-800 font-medium rounded-lg text-sm px-5 py-2 text-center me-2 mb-2"
                  >
                    {index + 1}. {stream.StreamName}
                  </button>

                  {stream.groups && stream.groups.length > 0 && (
                    <div className="ms-10 flex flex-wrap gap-2 mt-2">
                      {stream.groups.map((group, groupIndex) => (
                        <button
                          key={group.id}
                          onClick={() => handleGroupClick(group.id, group.Group_Name)}
                          className="bg-blue-100 hover:bg-blue-200 text-blue-800 text-sm font-medium px-3 py-1 rounded-full transition-colors"
                        >
                          {groupIndex + 1}. {group.Group_Name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}