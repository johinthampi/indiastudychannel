"use client";
import { BASE_URL } from "@/services/baseUrl";
import axios from "axios";
import { Building2, MapPin, Search } from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function StreamPage() {
  const { id } = useParams(); // Get stream ID from URL params
  const router = useRouter();
  const [stream, setStream] = useState(null);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [filteredColleges, setFilteredColleges] = useState([]); // Store filtered colleges
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [loading, setLoading] = useState({
    stream: true,
    countries: true,
    states: true,
    cities: true,
  });
  const [error, setError] = useState(null);

  // Fetch stream data (includes colleges)
  useEffect(() => {
    const fetchStream = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/coursestreams/${id}`);
        setStream(res.data.stream);
        setFilteredColleges(res.data.stream.colleges || []); // Initialize with stream colleges
      } catch (err) {
        console.error("Error fetching stream:", err);
        setError("Failed to load stream data. Please try again later.");
      } finally {
        setLoading((prev) => ({ ...prev, stream: false }));
      }
    };
    fetchStream();
  }, [id]);

  // Fetch countries
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/countries`);
        if (response.data.success) {
          setCountries(response.data.countries);
        }
      } catch (err) {
        setError(err.message);
        console.error("Error fetching countries:", err);
      } finally {
        setLoading((prev) => ({ ...prev, countries: false }));
      }
    };
    fetchCountries();
  }, []);

  // Fetch states
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/states`);
        const uniqueStates = [...new Map(response.data.map((state) => [state.name, state])).values()];
        setStates(uniqueStates);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching states:", err);
      } finally {
        setLoading((prev) => ({ ...prev, states: false }));
      }
    };
    fetchStates();
  }, []);

  // Fetch cities
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await axios.get(`${BASE_URL}/api/cities`);
        setCities(response.data.cities);
      } catch (err) {
        setError(err.message);
        console.error("Error fetching cities:", err);
      } finally {
        setLoading((prev) => ({ ...prev, cities: false }));
      }
    };
    fetchCities();
  }, []);

  // Filter colleges based on search and location filters
  useEffect(() => {
    if (!stream?.colleges) return;

    const filtered = stream.colleges.filter((college) => {
      const matchesSearch = college.college_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (college.city?.name && college.city.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (college.State?.name && college.State.name.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesCountry = selectedCountry
        ? college.country?.name === selectedCountry
        : true;

      const matchesState = selectedState
        ? college.State?.name === selectedState
        : true;

      const matchesCity = selectedCity
        ? college.city?.name === selectedCity
        : true;

      return matchesSearch && matchesCountry && matchesState && matchesCity;
    });

    setFilteredColleges(filtered);
  }, [searchTerm, selectedCountry, selectedState, selectedCity, stream]);

  // Reset filters
  const resetFilters = () => {
    setSearchTerm("");
    setSelectedCountry("");
    setSelectedState("");
    setSelectedCity("");
    setFilteredColleges(stream?.colleges || []); // Reset to original colleges
  };

  if (loading.stream) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          Stream not found
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl sm:tracking-tight lg:text-6xl">
            {stream.StreamName} Colleges in India
          </h1>
          <p className="mt-3 max-w-2xl mx-auto text-xl text-gray-500 sm:mt-4">
            Everything you need to know about {stream.StreamName}
          </p>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-8 border border-gray-100">
          {/* Search Bar */}
          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search by college name, city, or state..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 outline-none"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-gray-200">
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setSelectedState("");
                  setSelectedCity("");
                }}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none"
                disabled={loading.countries}
              >
                <option value="">All Countries</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.name}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <MapPin className="h-4 w-4 mr-1" />
                State
              </label>
              <select
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none"
                disabled={loading.states}
              >
                <option value="">All States</option>
                {states.map((state) => (
                  <option key={state.id} value={state.name}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                <Building2 className="h-4 w-4 mr-1" />
                City
              </label>
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none"
                disabled={loading.cities}
              >
                <option value="">All Cities</option>
                {cities.map((city) => (
                  <option key={city.id} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
          <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
            <h2 className="text-lg leading-6 font-medium text-gray-900">Overview</h2>
          </div>
          <div className="px-4 py-5 sm:p-6">
            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: stream.Description }} />
            <div className="prose max-w-none mt-6" dangerouslySetInnerHTML={{ __html: stream.Description2 }} />
          </div>

          <div className="bg-blue-50 px-4 py-5 sm:px-6 border-t border-b border-blue-200">
            <h2 className="text-lg leading-6 font-medium text-blue-800">Quick Summary</h2>
          </div>
          <div className="px-4 py-5 sm:p-6 bg-blue-50">
            <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: stream.Summary }} />
          </div>
        </div>

        {/* Colleges Section */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center">
              <Building2 className="w-6 h-6 mr-2 text-blue-600" />
              Top Colleges Offering {stream.StreamName}
            </h2>
            <span className="text-sm text-gray-500">{filteredColleges.length} colleges found</span>
          </div>

          {filteredColleges.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredColleges.map((college) => (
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
                      <h3 className="font-semibold text-gray-900 text-lg leading-tight">
                        {college.college_name}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">{college.title}</p>
                      <div className="mt-3 flex items-center text-sm text-gray-500">
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>
                          {college.city?.name || "Unknown city"}, {college.State?.name || "Unknown state"}
                        </span>
                      </div>
                    </div>
                    <button
                      className="ml-2 text-blue-600 hover:text-blue-800 text-sm font-medium"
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
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">No colleges found for this stream with the selected filters</p>
              <button
                onClick={resetFilters}
                className="mt-4 bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-600 transition-colors duration-200"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}