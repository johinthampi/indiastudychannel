"use client";
import { useSearchParams, useParams, useRouter } from "next/navigation";
import axios from "axios";
import { BASE_URL } from "@/services/baseUrl";
import { useState, useEffect } from 'react';
import * as React from 'react';
import { BookOpen, Clock, Award, ChevronRight, Users, Bookmark, Share2 } from 'lucide-react';

export default function StreamPage(props) {
  const [activeTab, setActiveTab] = useState('overview');
  const [activeFaq, setActiveFaq] = useState(null);
  const [streamData, setStreamData] = useState(null);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  const id = params?.id;
  console.log(id);
  
  const name = searchParams?.get("name");
  const streamName = name || "Course Stream";

  // Function to create markup from HTML string
  const createMarkup = (htmlContent) => {
    return { __html: htmlContent };
  };

  useEffect(() => {
    if (!id) {
      router.replace("/404");
      return;
    }

    axios.get(`${BASE_URL}/api/coursestreams/${id}`)
      .then(res => {
        if (!res.data?.stream) {
          router.replace("/404");
        } else {
          setStreamData(res.data.stream);
        }
      })
      .catch(err => {
        console.error("Error fetching stream data:", err);
        router.replace("/404");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleGroupClick = (groupId, groupName) => {
    router.push(`/courses/groups/${groupId}?name=${encodeURIComponent(groupName)}`);
  };

  if (loading) return <p>Loading...</p>;
  if (!streamData) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Course Hero Section */}
      <div className="bg-blue-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:items-center lg:justify-between">
            <div className="lg:w-2/3">
              <p className="text-blue-200 text-sm uppercase font-semibold tracking-wide">Course Stream</p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {streamData.StreamName}
              </h1>
              <div className="mt-4 text-lg" dangerouslySetInnerHTML={createMarkup(streamData.Description)}></div>
            </div>
            <div className="mt-8 lg:mt-0 lg:w-1/3"></div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Clock className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-gray-500 text-sm">Program Duration</h3>
              <p className="font-semibold text-lg">4 Years</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <Award className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-gray-500 text-sm">Career Opportunity</h3>
              <p className="font-semibold text-lg">High Demand</p>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-lg shadow p-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">About {streamData.StreamName}</h2>
            <div className="prose max-w-none">
              <div dangerouslySetInnerHTML={createMarkup(streamData.Description2)}></div>
              {/* <p className="mt-4">
                Engineering encompasses a wide range of disciplines, including mechanical, electrical, civil, chemical, computer, and many more. Each discipline focuses on different aspects of applying scientific principles to solve problems and create solutions.
              </p>
              <p className="mt-4">
                Engineers are problem-solvers who use their knowledge of science and mathematics to develop technologies and systems that address human needs and challenges. They design, build, and maintain everything from buildings and bridges to computers and medical devices.
              </p> */}
              <div className="mt-8" dangerouslySetInnerHTML={createMarkup(streamData.Summary)}></div>
            </div>
          </div>

          {/* Courses Tab */}
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6 mt-9">Related {streamData.StreamName} Courses</h2>
            {streamData.groups && streamData.groups.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {streamData.groups.map((group) => (
                  <div
                    key={group.id}
                    onClick={() => handleGroupClick(group.id, group.Group_Name)}
                    className="cursor-pointer border rounded-lg overflow-hidden hover:shadow-md transition-shadow duration-300"
                  >
                    <div className="p-6">
                      <h3 className="text-lg font-medium text-blue-600 hover:text-blue-800">{group.Group_Name}</h3>
                      <div dangerouslySetInnerHTML={createMarkup(group.Summary)}></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p>No related courses available.</p>
            )}
            <div className="mt-8 text-center">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md font-medium">
                View All {streamData.StreamName} Courses
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}