"use client";
import React, { useState, useMemo, useEffect } from 'react';
import { Search, MapPin, Building, GraduationCap } from 'lucide-react';
import axios from 'axios';
import { BASE_URL } from '@/services/baseUrl';
import { useRouter } from 'next/navigation'; // App Router

const UniversityPage = () => {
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
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState({
    countries: true,
    states: true,
    cities: true,
    universities: true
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
        console.error('Error fetching streams:', err);
      }
    };
    fetchStream()
  }, [])
  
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

  // Fetch universities with filters
  useEffect(() => {
    const fetchUniversities = async () => {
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

        const res = await axios.get(`${BASE_URL}/api/universities`, { params });
        setUniversities(res.data.universities);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching universities:', err);
      } finally {
        setLoading(prev => ({ ...prev, universities: false }));
      }
    };
    fetchUniversities();
  }, [selectedCountry, selectedState, selectedCity, selectedStream, searchTerm, countries, states, cities]);

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCountry('');
    setSelectedState('');
    setSelectedCity('');
    setSelectedStream('');
  };


  if (loading.universities) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-lg font-medium text-gray-700">Loading universities...</p>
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
   <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      {/* Hero Section */}
      <div className="bg-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex justify-center items-center mb-6">
            <GraduationCap className="h-12 w-12 mr-4" />
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Top Universities in India - Admissions 2025 - 2026
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-blue-100 max-w-6xl mx-auto">
           Are you looking for the top universities in India for your education? IndiaStudyChannel.com brings to you the most comprehensive directory of universities, courses and colleges in India. Look for the best universities in India and check out the courses, colleges and admissions. Check out the admission process in the universities and colleges in India for the academic year 2025 - 2026.
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 -mt-1">
        {/* Search Card */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-12 border border-gray-100 transform transition-all duration-300 hover:shadow-xl">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center">
            <Search className="mr-3 h-6 w-6 text-blue-500" />
            Find Your Ideal University
          </h2>
          
          {/* Search Bar */}
          <div className="relative mb-8">
            <input
              type="text"
              placeholder="Search universities by name, location, or program..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-14 pr-6 py-4 text-lg border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-200 outline-none"
            />
            <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          </div>

          

          {/* Location Filters */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-gray-200">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">
                Country
              </label>
              <div className="relative">
                <select
                  value={selectedCountry}
                  onChange={(e) => {
                    setSelectedCountry(e.target.value);
                    setSelectedState('');
                    setSelectedCity('');
                  }}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none appearance-none"
                >
                  <option value="">Select Country</option>
                  {countries.map((country) => (
                    <option key={country.id} value={country.name}>
                      {country.name}
                    </option>
                  ))}
                </select>
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">
                State
              </label>
              <div className="relative">
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none appearance-none"
                >
                  <option value="">Select State</option>
                  {states.map((state) => (
                    <option key={state.id} value={state.name}>
                      {state.name}
                    </option>
                  ))}
                </select>
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 uppercase tracking-wider">
                City
              </label>
              <div className="relative">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-200 outline-none appearance-none"
                >
                  <option value="">Select City</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </select>
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Results Section */}
        <div className="mb-8 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">
            {universities.length} Universities Found
          </h2>
          {/* <button
            onClick={resetFilters}
            className="text-blue-600 hover:text-blue-800 font-medium flex items-center"
          >
            Reset All Filters
            <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
          </button> */}
        </div>

        {/* University Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {universities.length > 0 ? (
            universities.map((university) => (
              <div
                key={university.id}
                className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-all duration-300"
              >
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  {university.photo ? (
                    <img
                      src={`${BASE_URL}${university.photo}`}
                      alt={university.university_name}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-blue-50">
                      <GraduationCap className="h-16 w-16 text-blue-300" />
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                    <h3 className="text-xl font-bold text-white">
                      {university.university_name}
                    </h3>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center text-gray-600 mb-3">
                    <MapPin className="h-4 w-4 mr-2 text-blue-500" />
                    <span className="text-sm">
                      {university.city?.name || 'City not specified'}, {university.State?.name || 'State not specified'}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-center mt-6">
                    <button
                      onClick={() =>
                        router.push(
                          `/universities/${university.id}?name=${encodeURIComponent(university.university_name)}`
                        )
                      }
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200 flex items-center"
                    >
                      View Details
                      <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                      </svg>
                    </button>
                    
                    <span className="text-xs font-medium px-3 py-1 bg-blue-100 text-blue-800 rounded-full">
                      {university.country?.name || 'Country not specified'}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16">
              <div className=" inline-block">
                <GraduationCap className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-3">No universities match your search</h3>
                <p className="text-gray-500 mb-6 max-w-md mx-auto">
                  Try adjusting your filters or search term to find what you're looking for.
                </p>
                <button
                  onClick={resetFilters}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
                >
                  Clear All Filters
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UniversityPage;