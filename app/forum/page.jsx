"use client"
import React, { useEffect, useState } from 'react'
import { Search, Filter, ChevronDown, ChevronUp } from 'lucide-react';
import { format } from 'date-fns';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { BASE_URL } from '@/services/baseUrl';

function Forum() {

  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [posts, setPosts] = useState([])
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({
    key: 'updated_at',
    direction: 'desc'
  });
// Fetch categories from API
useEffect(() => {
  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/forums/categories/`);
      //console.log("forum category:",res);
      
      const categoryNames = res.data.categories.map(cat => cat.name);
      setCategories(categoryNames);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };
  fetchCategories();
}, []);
  
  // Fetch Posts from API
useEffect(() => {
  const fetchPosts = async () => {
    try {
      const res = await axios.get(`${BASE_URL}/api/forums/posts`);
      //console.log("forum post:",res.data?.posts?.author);
      
      const postData = res.data.posts
      setPosts(postData);
    } catch (error) {
      console.error("Error fetching posts:", error);
    }
  };
  fetchPosts();
}, []);

  // Format date
  const formatDate = (dateString) =>
    dateString ? format(new Date(dateString), "dd-MM-yyyy") : "—";

  // Handle sorting
  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

    

  // Filter and sort forums
  // const filteredAndSortedForums = [...forums]
  //   .filter(forum => 
  //     forum.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //     forum.title.toLowerCase().includes(searchTerm.toLowerCase())
  //   )
  //   .sort((a, b) => {
  //     if (a[sortConfig.key] < b[sortConfig.key]) {
  //       return sortConfig.direction === 'asc' ? -1 : 1;
  //     }
  //     if (a[sortConfig.key] > b[sortConfig.key]) {
  //       return sortConfig.direction === 'asc' ? 1 : -1;
  //     }
  //     return 0;
  //   });

  // Render sort arrow
  const renderSortArrow = (columnName) => {
    if (sortConfig.key === columnName) {
      return sortConfig.direction === 'asc' 
        ? <ChevronUp className="w-4 h-4 inline-block ml-1" /> 
        : <ChevronDown className="w-4 h-4 inline-block ml-1" />;
    }
    return null;
  };

   // Filter & sort posts
   const filteredAndSortedPosts = [...posts]
  .filter((post) => {
    const authorName = post.author?.name?.toLowerCase() || "";
    const title = post.title?.toLowerCase() || "";
    const matchesSearch =
      authorName.includes(searchTerm.toLowerCase()) ||
      title.includes(searchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "All Categories" ||
      post.category?.name === selectedCategory;

    return matchesSearch && matchesCategory;
  })
  .sort((a, b) => {
    const aVal = a[sortConfig.key] || "";
    const bVal = b[sortConfig.key] || "";
    if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
    if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
    return 0;
  });

  return (
    <>
      {/* <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"> */}
        {/* Hero Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">India Discussion Forums</h1>
          <p className="text-gray-600 mb-6">
            Participate in Indian discussion forum and make revenue from each post.
            This is a general discussion forum site which includes technology
            forum, political discussions, travel, education and sports forums, religious forum,
            entertainment forum, and so on. You are welcome to the
            best forum to actively participate in our forum discussions, share your
            thoughts, express your views or silently watch what others talk.
          </p>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center">
            {/* <p className="text-gray-600 mb-4 sm:mb-0">
              <span className="font-semibold">Earn rewards:</span> Weekly cash prizes | Monthly awards | AdSense revenue
            </p> */}
          <button className="px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-800 shadow-sm"
          onClick={() => router.push('/forum/create')}
          >
              Start New Thread / Ask Question
            </button>
          </div>
      </div>
      
      <div className="w-full ">
  <div className="p-6 border rounded-lg bg-blue-50  border-blue-400 m-8">
    <ul className="flex flex-wrap justify-center gap-x-10 text-lg">
      <li key="all">
              <button 
                onClick={() => setSelectedCategory('All Categories')}
                className={`text-gray-700 hover:text-blue-600 ${
                  selectedCategory === 'All Categories' ? 'font-bold text-blue-700' : ''
                }`}
              >
                All Categories
              </button>
            </li>
            {categories.map((item) => (
              <li key={item}>
                <button 
                  onClick={() => setSelectedCategory(item)}
                  className={`text-gray-700 hover:text-blue-600 ${
                    selectedCategory === item ? 'font-bold text-blue-700' : ''
                  }`}
                >
                  {item}
                </button>
              </li>
            ))}
    </ul>
  </div>
</div>
      
      {/* table */}
      <div className="relative overflow-x-auto  sm:rounded-lg mx-8">
      <div className="p-5 bg-white">
        <h1 className="text-lg font-semibold text-left text-gray-900">Community Forums</h1>
        <p className="mt-1 text-sm font-normal text-gray-500">Join our community discussions on various topics. Share your thoughts, ask questions, and connect with other members.</p>
        
        {/* Search and filter bar */}
        <div className="mt-4 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-grow">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <Search className="w-4 h-4 text-gray-500" />
            </div>
            <input
              type="text"
              className="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm"
              placeholder="Search forums..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center">
  <Filter className="w-4 h-4 text-gray-500 mr-2" />
  <select
  className="bg-white border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
  value={selectedCategory}
  onChange={(e) => setSelectedCategory(e.target.value)}
>
  <option>All Categories</option>
  {categories.map((item) => (
    <option key={item} value={item}>
      {item}
    </option>
  ))}
</select>
</div>
        </div>
      </div>
      
      <table className="w-full text-sm text-left text-gray-500">
        <thead className="text-xs text-gray-700 uppercase bg-gray-50">
        <tr>
              <th
                className="px-6 py-3 cursor-pointer"
                onClick={() => requestSort("title")}
              >
                Title {renderSortArrow("title")}
              </th>
              <th
                className="px-6 py-3 cursor-pointer"
                onClick={() => requestSort("author")}
              >
                Author {renderSortArrow("author")}
              </th>
              <th
                className="px-6 py-3 cursor-pointer"
                onClick={() => requestSort("updated_at")}
              >
                Date {renderSortArrow("updated_at")}
              </th>
            </tr>
        </thead>
        <tbody>
            {filteredAndSortedPosts.length > 0 ? (
              filteredAndSortedPosts.map((post) => (
                <tr key={post.id} className="bg-white border-b border-gray-200">
                  <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap hover:text-blue-600">
                                      <Link href={`/forum/${post.id}`}>

                    {post.title}
                    <div className="text-xs text-blue-600 mt-1">
                      {post.category?.name || "No Category"}
                      </div>
                       </Link>
                    </td>
                   
                  <td className="px-6 py-4 font-medium text-black">
                    {post.author?.name || "Unknown"}
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {formatDate(post.updated_at)}
                  </td>
                </tr>
              ))
            ) : (
              <tr className="bg-white">
                <td
                  colSpan="3"
                  className="px-6 py-4 text-center text-gray-500"
                >
                  No forums found matching your search.
                </td>
              </tr>
            )}
          </tbody>
      </table>
      
      {/* Pagination */}
      <div className="p-4 bg-white flex justify-between items-center border-t border-gray-200">
  <div className="text-sm text-gray-500">
    Showing {filteredAndSortedPosts.length} of {posts.length} posts
  </div>
  <div className="flex items-center gap-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium flex items-center"
           onClick={() => router.push('/forum/create')}
            >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 md:mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
      </svg>
      <span className="hidden md:inline">Start New Thread/Ask Question</span>
    </button>
    <div className="flex space-x-1">
      <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50">Previous</button>
      <button className="px-3 py-1 border border-blue-600 rounded-md bg-blue-600 text-white hover:bg-blue-700">1</button>
      <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50">2</button>
      <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50">3</button>
      <button className="px-3 py-1 border border-gray-300 rounded-md bg-white text-gray-700 hover:bg-gray-50">Next</button>
    </div>
  </div>
</div>
    </div>
     
    </>
  )
}

export default Forum