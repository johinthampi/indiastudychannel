"use client";

import { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  Briefcase,
  Clock,
  X,
  Filter,
  User,
} from "lucide-react";
import { BASE_URL } from "@/services/baseUrl";
import axios from "axios";
import toast from "react-hot-toast";
import Link from "next/link";

const JobPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filters, setFilters] = useState({
    country: "",
    state: "",
    city: "",
    category: "",
  });
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState([]);
  const [filteredStates, setFilteredStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  const [allCities, setAllCities] = useState([]);

  // Fetch all initial data
  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [countriesRes, statesRes, categoriesRes, citiesRes] =
        await Promise.all([
          axios.get(`${BASE_URL}/api/countries`),
          axios.get(`${BASE_URL}/api/states`),
          axios.get(`${BASE_URL}/api/jobcategory`),
          axios.get(`${BASE_URL}/api/cities`),
        ]);
      //console.log(statesRes.data.map(s => s.name));
      setCountries(countriesRes.data.countries.map((c) => c.name));
      setStates(statesRes.data);
      setCategories(categoriesRes.data.categories.map((c) => c.name));
      setAllCities(citiesRes.data.cities.map((city) => city.name));
      //console.log(categories);

      await fetchJobs();
    } catch (error) {
      console.error("Initial data fetch error:", error);
      toast.error("Failed to load initial data");
    } finally {
      setLoading(false);
      setIsFirstLoad(false);
    }
  };

  // Fetch jobs with current filters
  const fetchJobs = async (customParams = null) => {
    try {
      setLoading(true);

      // Use customParams if provided, otherwise build from current state
      const params = customParams || new URLSearchParams();
      if (!customParams && searchTerm) params.append("search", searchTerm);
      if (!customParams && filters.country)
        params.append("country", filters.country);
      if (!customParams && filters.state) params.append("state", filters.state);
      if (!customParams && filters.city) params.append("city", filters.city);
      if (!customParams && filters.category)
        params.append("category", filters.category);

      const res = await axios.get(`${BASE_URL}/api/jobs?${params.toString()}`);
      setJobs(res.data.data.jobs || []);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error("Error fetching jobs");
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle filter changes
  const handleFilterChange = (name, value) => {
    setFilters((prev) => {
      const newFilters = { ...prev, [name]: value };

      return newFilters;
    });
  };

  useEffect(() => {
    setFilteredStates(states.map((s) => s.name));
  }, [states]);

  useEffect(() => {
    setCities(allCities);
  }, [allCities]);

  // Filter states based on country

  // Initial data load
  useEffect(() => {
    fetchInitialData();
  }, []);

  // Auto-search when filters change (except first load)
  useEffect(() => {
    if (!isFirstLoad) {
      const timer = setTimeout(() => {
        fetchJobs();
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [filters, isFirstLoad]);

  const handleSearch = () => {
    fetchJobs();
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };
  const clearSearch = () => {
    setSearchTerm(""); // Clear the search term in state

    // Create new params without search term but keeping other filters
    const params = new URLSearchParams();
    if (filters.country) params.append("country", filters.country);
    if (filters.state) params.append("state", filters.state);
    if (filters.city) params.append("city", filters.city);
    if (filters.category) params.append("category", filters.category);

    // Immediately fetch jobs with current filters (excluding search)
    fetchJobs(params);
  };

  const clearFilters = () => {
    setSearchTerm("");
    setFilters({
      country: "",
      state: "",
      city: "",
      category: "",
    });
    // No need to call fetchJobs here - the useEffect will trigger it
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Active filters count for badge
  const activeFiltersCount = Object.values(filters).filter(Boolean).length;

  if (loading && isFirstLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-gray-50 to-blue-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
            Find Your Dream Job in India
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
            Browse thousands of job listings and find the perfect opportunity
            for your career growth.
          </p>
        </div>

        {/* Search Section */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-gray-200">
          <div className="flex flex-col lg:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Job title, company, or keywords..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full pl-12 pr-10 py-3 border-2 border-gray-200 rounded-xl focus:border-blue-600 focus:ring-4 focus:ring-blue-100 outline-none transition-all duration-200 text-gray-700"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>

            <button
              onClick={handleSearch}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900 text-white rounded-xl transition-all duration-200 font-semibold shadow-md hover:shadow-lg"
            >
              <Search className="w-5 h-5" />
              Search
            </button>

            {/* Mobile filters button */}
            <button
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden flex items-center justify-center gap-2 px-4 py-3 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 transition-all"
            >
              <Filter className="w-5 h-5" />
              Filters{" "}
              {activeFiltersCount > 0 && (
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {activeFiltersCount}
                </span>
              )}
            </button>
          </div>

          {/* Mobile filters overlay */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 lg:hidden">
              <div className="absolute right-0 top-0 h-full w-4/5 bg-white shadow-xl p-6 overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold">Filters</h3>
                  <button
                    onClick={() => setMobileFiltersOpen(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                <FilterSection
                  filters={filters}
                  countries={countries}
                  states={states} // was filteredStates
                  filteredStates={filteredStates}
                  cities={cities}
                  categories={categories}
                  handleFilterChange={handleFilterChange}
                  clearFilters={clearFilters}
                />
              </div>
            </div>
          )}

          {/* Category chips */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Categories
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => handleFilterChange("category", "")}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  !filters.category
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                All Categories
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => handleFilterChange("category", category)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    filters.category === category
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Active filters display */}
          {(filters.country ||
            filters.state ||
            filters.city ||
            filters.category) && (
            <div className="flex flex-wrap items-center gap-2 mt-4">
              <span className="text-sm text-gray-600">Active filters:</span>
              {filters.country && (
                <FilterPill
                  label={`Country: ${filters.country}`}
                  onRemove={() => handleFilterChange("country", "")}
                />
              )}
              {filters.state && (
                <FilterPill
                  label={`State: ${filters.state}`}
                  onRemove={() => handleFilterChange("state", "")}
                />
              )}
              {filters.city && (
                <FilterPill
                  label={`City: ${filters.city}`}
                  onRemove={() => handleFilterChange("city", "")}
                />
              )}
              {filters.category && (
                <FilterPill
                  label={`Category: ${filters.category}`}
                  onRemove={() => handleFilterChange("category", "")}
                />
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-blue-600 hover:text-blue-800 font-medium ml-2"
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Main content */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop filters */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 sticky top-4">
              <FilterSection
                filters={filters}
                countries={countries}
                states={states} // was filteredStates
                filteredStates={filteredStates}
                cities={cities}
                categories={categories}
                handleFilterChange={handleFilterChange}
                clearFilters={clearFilters}
              />
            </div>
          </div>

          {/* Job listings */}
          <div className="flex-1">
            {/* Results header */}
            <div className="flex justify-between items-center mb-6 bg-white rounded-xl shadow-lg p-4">
              <h2 className="text-xl font-semibold text-gray-900">
                {jobs.length} {jobs.length === 1 ? "Job" : "Jobs"} Found
              </h2>
              <div className="text-sm text-gray-600">
                {filters.country ||
                filters.state ||
                filters.city ||
                filters.category ? (
                  <span>Filtered results</span>
                ) : (
                  <span>Showing all jobs</span>
                )}
              </div>
            </div>

            {/* Loading state */}
            {loading && !isFirstLoad && (
              <div className="flex justify-center my-8">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
              </div>
            )}

            {/* Job listings */}
            {!loading && (
              <div className="space-y-4">
                {jobs.map((job) => (
                  <JobCard key={job.id} job={job} formatDate={formatDate} />
                ))}
              </div>
            )}

            {/* No results */}
            {!loading && jobs.length === 0 && (
              <div className="text-center py-16 bg-white rounded-xl shadow-lg">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                  No jobs found
                </h3>
                <p className="text-gray-600 mb-6 max-w-md mx-auto">
                  {searchTerm ||
                  filters.country ||
                  filters.state ||
                  filters.city ||
                  filters.category
                    ? "Try adjusting your search criteria or clearing filters"
                    : "Currently there are no job listings available. Please check back later."}
                </p>
                {(searchTerm ||
                  filters.country ||
                  filters.state ||
                  filters.city ||
                  filters.category) && (
                  <button
                    onClick={clearFilters}
                    className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-medium transition-all"
                  >
                    Clear All Filters
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Reusable components
const FilterSection = ({
  filters,
  countries,
  states,
  filteredStates,
  cities,
  categories,
  handleFilterChange,
  clearFilters,
}) => (
  <div className="space-y-6">
    <div>
      <h4 className="font-medium text-gray-900 mb-3">Location</h4>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Country
          </label>
          <select
            value={filters.country}
            onChange={(e) => handleFilterChange("country", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          >
            <option value="">All Countries</option>
            {countries.map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            State
          </label>
          <select
            value={filters.state}
            onChange={(e) => handleFilterChange("state", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            //disabled={!filters.country}
          >
            <option value="">All States</option>
            {filteredStates.map((state) => (
              <option key={state} value={state}>
                {state}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            City
          </label>
          <select
            value={filters.city}
            onChange={(e) => handleFilterChange("city", e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
            //disabled={!filters.state}
          >
            <option value="">All Cities</option>
            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>

    <div>
      <h4 className="font-medium text-gray-900 mb-3">Job Type</h4>
      <div className="space-y-2">
        {categories.map((category) => (
          <label key={category} className="flex items-center space-x-2">
            <input
              type="radio"
              name="category"
              checked={filters.category === category}
              onChange={() => handleFilterChange("category", category)}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <span className="text-sm text-gray-700">{category}</span>
          </label>
        ))}
        <label className="flex items-center space-x-2">
          <input
            type="radio"
            name="category"
            checked={!filters.category}
            onChange={() => handleFilterChange("category", "")}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <span className="text-sm text-gray-700">All Categories</span>
        </label>
      </div>
    </div>

    <button
      onClick={clearFilters}
      className="w-full py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
    >
      Reset Filters
    </button>
  </div>
);

const FilterPill = ({ label, onRemove }) => (
  <div className="flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
    <span>{label}</span>
    <button
      onClick={onRemove}
      className="ml-2 text-gray-500 hover:text-gray-700"
    >
      <X className="w-4 h-4" />
    </button>
  </div>
);

const JobCard = ({ job, formatDate }) => (
  <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all border border-gray-200 overflow-hidden group">
    <div className="p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
        <div className="flex-1">
          <Link href={`/jobs/${job.id}`}>
            <h3 className="text-xl font-semibold text-gray-900 mb-1 group-hover:text-blue-600 transition-colors">
              {job.title}
            </h3>
          </Link>
          <p className="text-lg text-gray-700 font-medium">
            {job.company_name}
          </p>
          <div className="flex items-center text-gray-600 mt-2">
            <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>
              {[job.city?.name, job.state?.name, "India"]
                .filter(Boolean)
                .join(", ")}
            </span>
          </div>
        </div>
        <div className="md:text-right">
          <div className="flex items-center md:justify-end text-gray-500 text-sm">
            <User className="w-5 h-5 mr-2 mb-2 text-blue-500 flex-shrink-0" />
            <span className="text-gray-600">Posted by: {job.author.name}</span>
          </div>

          <div className="flex items-center md:justify-end text-gray-500 text-sm">
            <Clock className="w-4 h-4 mr-1 flex-shrink-0" />
            <span>Posted: {formatDate(job.posted_date)}</span>
          </div>
          {job.last_date_to_apply && (
            <div className="text-sm text-red-600 mt-1">
              Apply before: {formatDate(job.last_date_to_apply)}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {job.categories?.map((category) => (
          <span
            key={category.id}
            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
          >
            {category.name}
          </span>
        ))}
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          <Briefcase className="w-3 h-3 mr-1" />
          {job.experience_required || "0"} yrs exp
        </span>
      </div>

      <div
        className="text-gray-600 mb-6 leading-relaxed prose prose-sm max-w-none line-clamp-3"
        dangerouslySetInnerHTML={{ __html: job.summary }}
      />

      <div className="flex flex-wrap gap-3">
        <a
          href={job.website}
          target="_blank"
          rel="noopener noreferrer"
          className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
        >
          Website
        </a>
        <Link href={`/jobs/${job.id}`}>
          <div className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
            View Details
          </div>
        </Link>
        <a
          href={`mailto:${job.application_email}`}
          className="px-5 py-2 border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg font-medium transition-colors"
        >
          Apply Now
        </a>
      </div>
    </div>
  </div>
);

export default JobPage;
