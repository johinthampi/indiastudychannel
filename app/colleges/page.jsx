"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, Building, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { BASE_URL } from '@/services/baseUrl';
import { useRouter } from 'next/navigation'; // App Router

const CollegePage = () => {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedStream, setSelectedStream] = useState('');
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [streams, setStreams] = useState([])
  const [cities, setCities] = useState([]);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState({
    countries: true,
    states: true,
    cities: true,
    colleges: true
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStream = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/api/coursestreams`)
        if (res.data.success) {
          setStreams(res.data.streams)
        }
      }
      catch (err) {
        setError(err.message);
        console.error('Error fetching countries:', err);
      }
    };
    fetchStream()
  }, [])
  //console.log("stream",streams.map((stream)=>(stream.StreamName)));
  
  
  // Fetch countries
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const response = await axios.get('http://localhost:5001/api/countries');
        if (response.data.success) {
          setCountries(response.data.countries);
        }
      } catch (err) {
        setError(err.message);
        console.error('Error fetching countries:', err);
      } finally {
        setLoading(prev => ({ ...prev, countries: false }));
      }
    };
    fetchCountries();
  }, []);

  // Fetch states
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await axios.get('http://localhost:5001/api/states/');
        const uniqueStates = [...new Map(response.data.map(state => 
          [state.name, state])).values()];
        setStates(uniqueStates);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching states:', err);
      } finally {
        setLoading(prev => ({ ...prev, states: false }));
      }
    };
    fetchStates();
  }, []);

  // Fetch cities
  useEffect(() => {
    const fetchCities = async () => {
      try {
        const response = await axios.get('http://localhost:5001/api/cities');
        setCities(response.data.cities);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching cities:', err);
      } finally {
        setLoading(prev => ({ ...prev, cities: false }));
      }
    };
    fetchCities();
  }, []);

  // Fetch colleges with filters
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        // Map selected names to IDs
        const selectedCountryId = countries.find(c => c.name === selectedCountry)?.id || '';
        const selectedStateId = states.find(s => s.name === selectedState)?.id || '';
        const selectedCityId = cities.find(c => c.name === selectedCity)?.id || '';

        const params = {
          country_id: selectedCountryId,
          state_id: selectedStateId,
          city_id: selectedCityId,
          stream: selectedStream === 'All' ? '' : selectedStream,
          search: searchTerm
        };

        const res = await axios.get(`${BASE_URL}/api/college`, { params });
        setColleges(res.data.colleges);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching colleges:', err);
      } finally {
        setLoading(prev => ({ ...prev, colleges: false }));
      }
    };
    fetchColleges();
  }, [selectedCountry, selectedState, selectedCity, selectedStream, searchTerm, countries, states, cities]);

  //const streams = ["All", "Engineering", "Computer Science", "Medicine", "Business", "Law", "Arts", "Sciences"];

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCountry('');
    setSelectedState('');
    setSelectedCity('');
    setSelectedStream('');
  };

  const handleStreamClick = (streamId, streamName) => {
    router.push(`/colleges/streams/${streamId}?name=${encodeURIComponent(streamName)}`)
  }

  if (loading.colleges) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">Loading colleges...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg max-w-md">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Error loading data</h3>
          <p className="text-gray-500 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg font-semibold hover:bg-blue-600 transition-colors duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-100 to-blue-50 border-b py-16">
        <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-center">
            <div className="flex items-center space-x-3">
              <GraduationCap className="h-10 w-10 text-blue-600" />
              <h1 className="text-4xl py-4 font-bold text-blue-600">
                College Admissions in India
              </h1>
            </div>
          </div>
          <div className='flex justify-center items-center font-bold pb-5 mt-4'>
            <p>Are you looking for College Admissions in India for the academic year 2025 - 2026? Search for any colleges in India and find the admissions notifications. Also, learn more about the application dates, prospectus, fees structure and more.</p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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

          {/* Stream Buttons */}
          <div className="mb-6">
            <div className="flex flex-wrap gap-2">
              {streams.map((stream) => (
                <button
                  key={stream.id}
                   onClick={() => handleStreamClick(stream.id, stream.StreamName)}
                  //onClick={() => setSelectedStream(stream === 'All' ? '' : stream)}
                  className={`px-8 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 ${
                    selectedStream === stream || (selectedStream === '' && stream === 'All')
                      ? 'bg-blue-400 text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {stream.StreamName} College
                </button>
              ))}
            </div>
          </div>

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
                  setSelectedState('');
                  setSelectedCity('');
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
                <Building className="h-4 w-4 mr-1" />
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

        {/* Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {colleges.map((college) => (
            <div
              key={college.id}
              className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 overflow-hidden group"
            >
              <div className="relative overflow-hidden h-48 bg-gray-100">
                {college.photo ? (
                  <img
                    src={`${BASE_URL}${college.photo}`}
                    alt={college.college_name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-blue-50">
                    <GraduationCap className="h-16 w-16 text-blue-300" />
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors duration-200">
                  {college.college_name}
                </h3>
                <div className="flex items-center text-gray-600 mb-3">
                  <MapPin className="h-4 w-4 mr-1" />
                  <span className="text-sm">
                    {college.city?.name || 'Unknown city'}, {college.State?.name || 'Unknown state'}
                  </span>
                </div>
                <div className="flex items-center text-gray-600 mb-3">
                  <Building className="h-4 w-4 mr-1" />
                  <span className="text-sm">
                    {college.University?.name || 'Unknown university'}
                  </span>
                </div>
                <button
  onClick={() =>
    router.push(
      `/courses/colleges/${college.id}?name=${encodeURIComponent(college.college_name)}`
    )
  }
  className="w-full bg-blue-400 text-white py-3 rounded-xl font-semibold hover:bg-blue-800 transition-all duration-200 transform hover:scale-105 shadow-md hover:shadow-lg"
>
  View Details
</button>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {colleges.length === 0 && (
          <div className="text-center">
            <div className="bg-red-50 rounded-2xl shadow-lg p-8 mx-auto">
              <GraduationCap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No colleges found</h3>
              <p className="text-gray-500 mb-4">
                Try adjusting your search criteria or filters
              </p>
              <button
                onClick={resetFilters}
                className="bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-600 transition-colors duration-200"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CollegePage;