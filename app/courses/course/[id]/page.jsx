"use client";

import { useParams, useSearchParams, useRouter } from "next/navigation";
import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL } from "@/services/baseUrl";
import {
  BookOpen,
  Clock,
  Award,
  Tag,
  CheckCircle,
  Calendar,
  User,
  MapPin,
  Building2,
} from "lucide-react";

export default function CourseDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const id = params?.id;
  const name = searchParams?.get("name") || "Course Details";
  const [course, setCourse] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [collegesLoading, setCollegesLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch course data
  useEffect(() => {
    if (!id) {
      router.replace("/404");
      return;
    }

    axios
      .get(`${BASE_URL}/api/courses/${id}`)
      .then((res) => {
        if (!res.data?.course) {
          router.replace("/404");
        } else {
          setCourse(res.data.course);
        }
      })
      .catch((err) => {
        console.error("Error loading course", err);
        router.replace("/404");
      })
      .finally(() => setLoading(false));
  }, [id, router]);
  console.log("course",course);
  

  const createMarkup = (html) => ({ __html: html });

  if (loading) return <p>Loading...</p>;
  if (!course) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-blue-200 text-blue-800 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:items-center lg:justify-between">
            <div className="lg:w-2/3">
              <p className="text-blue-800 text-sm uppercase font-semibold tracking-wide">
                Course Details
              </p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {course.Course_Name}
              </h1>
              <p className="text-xl font-bold text-blue-800 mt-4">
                {course.Course_Full_Name}
              </p>
              <div
                className="mt-4 text-lg"
                dangerouslySetInnerHTML={createMarkup(course.Description)}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white p-6 rounded-lg shadow flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Clock className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-gray-500 text-sm">Duration</h3>
              <p className="font-semibold text-lg">{course.Duration}</p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <Award className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-gray-500 text-sm">Level</h3>
              <p className="font-semibold text-lg">
                {course.CourseLevel.Course_Level_Name}
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow flex items-center">
            <div className="p-3 rounded-full bg-indigo-100 text-indigo-600">
              <Tag className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <h3 className="text-gray-500 text-sm">Type</h3>
              <p className="font-semibold text-lg">
                {course.CourseType.CourseType}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              About {course.Course_Name}
            </h2>
            <div className="prose max-w-none">
              <div dangerouslySetInnerHTML={createMarkup(course.Summary)} />
              <div className="mt-4 bg-blue-50 p-4 rounded-lg border border-blue-100 cursor-pointer hover:border-blue-500"
              onClick={() => router.push(`/courses/streams/${course.CourseStream.id}`)}
              >
                <h3 className="font-medium text-blue-800 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2" /> Stream:{" "}
                  {course.CourseStream.StreamName}
                </h3>
                {/* <p
                  className="mt-1 text-sm text-blue-700"
                  dangerouslySetInnerHTML={createMarkup(
                    course.CourseStream.Description
                  )}
                /> */}
              </div>
              <div className="mt-4 bg-indigo-50 p-4 rounded-lg border border-indigo-100 cursor-pointer hover:border-indigo-500"
              onClick={() => router.push(`/courses/groups/${course.Course_Group_Id}`)}
              >
                <h3 className="font-medium text-indigo-800 flex items-center">
                  <BookOpen className="w-5 h-5 mr-2" /> Group:{" "}
                  {course.group?.Group_Name}
                </h3>
                {/* <p
                  className="mt-1 text-sm text-indigo-700"
                  dangerouslySetInnerHTML={createMarkup(
                    course.CourseGroup?.group?.Description
                  )}
                /> */}
              </div>
            </div>
          </div>
        </div>

        {/* Colleges Section */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Building2 className="w-6 h-6 mr-2 text-blue-600" />
              Colleges Offering {course.Course_Name}
            </h2>
            {/* <span className="text-sm text-gray-500">
              {colleges.length} colleges found
            </span> */}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {course.colleges?.map((college) => (
    <div
      key={college.id}
      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => {
        router.push(
          `/courses/colleges/${college.id}?name=${encodeURIComponent(college.college_name)}`
        );
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 text-sm leading-tight">
            {college.college_name || "College name not available"}
          </h3>
          <div className="mt-2 flex items-center text-xs text-gray-500">
            <MapPin className="w-3 h-3 mr-1" />
            <span>
              {college.state?.name || "State not available"}
            </span>
          </div>
        </div>
        <button
          className="ml-2 text-blue-600 hover:text-blue-800 text-xs font-medium"
          onClick={(e) => {
            e.stopPropagation();
            router.push(
              `/courses/colleges/${college.id}?name=${encodeURIComponent(college.college_name)}`
            );
          }}
        >
          View Details
        </button>
      </div>
    </div>
  ))}
</div>

          
        </div>
        
      </div>
    </div>
  );
}
