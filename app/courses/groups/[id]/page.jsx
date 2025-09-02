"use client";

import { useSearchParams, useParams, useRouter } from "next/navigation";
import axios from "axios";
import { BASE_URL } from "@/services/baseUrl";
import { useState, useEffect } from 'react';
import * as React from 'react';
import { Award, BookOpen } from "lucide-react";

// Dummy related groups (optional)
// const relatedGroups = [
//   { id: 1, name: "Engineering Foundations", description: "Covers common subjects across engineering fields." },
//   { id: 2, name: "Science Group", description: "Physics, Chemistry, and Math-oriented courses." },
//   { id: 3, name: "Commerce Core", description: "Focuses on business and economics." },
// ];

export default function GroupPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const id = params?.id;
  const name = searchParams?.get("name") || "Course Group";
  const [groupData, setGroupData] = useState(null);
  const [loading, setLoading] = useState(true);

  const createMarkup = (html) => ({ __html: html });

  useEffect(() => {
    if (!id) {
      router.replace("/404");
      return;
    }

    axios.get(`${BASE_URL}/api/coursegroups/${id}`)
      .then((res) => {
        if (!res.data?.group) {
          router.replace("/404");
        } else {
          setGroupData(res.data.group);
        }
      })
      .catch((err) => {
        console.error("Group fetch error:", err);
        router.replace("/404");
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleCourseClick = (courseId, courseName) => {
  router.push(`/courses/course/${courseId}?name=${encodeURIComponent(courseName)}`);
};

console.log("group--",groupData);

  if (loading) return <p>Loading...</p>;
  if (!groupData) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-blue-200 text-blue-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:items-center lg:justify-between">
            <div className="lg:w-2/3">
              <p className="text-blue-800 text-sm uppercase font-semibold tracking-wide">Course Group</p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {groupData.Group_Name}
              </h1>
              <div className="mt-4 text-lg" dangerouslySetInnerHTML={createMarkup(groupData.Description)}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
       {/* Stats */}
<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
  <div className="bg-white p-6 rounded-lg shadow flex items-center">
    <div className="p-3 rounded-full bg-blue-100 text-blue-600">
      <BookOpen className="w-6 h-6" />
    </div>
    <div className="ml-4">
      <h3 className="text-gray-500 text-sm">School Minimum Requirement</h3>
      <p className="font-semibold text-lg">
        {groupData.MinimumRequirement || "Plus Two or Diploma"}
      </p>
    </div>
  </div>
  <div className="bg-white p-6 rounded-lg shadow flex items-center">
    <div className="p-3 rounded-full bg-purple-100 text-purple-600">
      <Award className="w-6 h-6" />
    </div>
    <div className="ml-4">
      <h3 className="text-gray-500 text-sm">Popularity</h3>
      <p className="font-semibold text-lg">Growing</p>
    </div>
  </div>
        </div>

        {/* Overview */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">About {groupData.Group_Name}</h2>
          <div className="prose max-w-none">
            <div dangerouslySetInnerHTML={createMarkup(groupData.Description2)}></div>
            {/* <p className="mt-4">{groupData.Summary || "No additional information available."}</p> */}
            <div dangerouslySetInnerHTML={createMarkup(groupData.Summary)}></div>
          </div>

          {/* Related Groups (optional) */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Groups</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {groupData?.courses.map(course => (
                <div key={course.id}
                  onClick={()=>handleCourseClick(course.id, course.Course_Name)}
                  className="border rounded-lg overflow-hidden p-6 hover:shadow-md cursor-pointer">
                  <h3 className="text-lg font-medium text-blue-600">{course.Course_Name}</h3>
                  <div dangerouslySetInnerHTML={createMarkup(course.Summary)}></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}