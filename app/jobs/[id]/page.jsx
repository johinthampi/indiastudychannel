'use client'

import { useEffect, useState } from 'react'
import { Briefcase, Clock, MapPin, DollarSign, Bookmark, Share2, ArrowLeft, Building, Hash, Globe, User } from 'lucide-react'
import { BASE_URL } from '@/services/baseUrl'
import axios from 'axios'
import toast from 'react-hot-toast'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'

const JobDetailPage = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [relatedJobs, setRelatedJobs] = useState([])
  const router = useRouter()

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        setLoading(true)
        const res = await axios.get(`${BASE_URL}/api/jobs/${id}`)
        
        if (res.data.success) {
          setJob(res.data.data)
          
          // Fetch related jobs if available
          if (res.data.data.categories?.length) {
            const categoryId = res.data.data.categories[0].id
            const relatedRes = await axios.get(`${BASE_URL}/api/jobs?category=${categoryId}&limit=3`)
            setRelatedJobs(relatedRes.data.data?.jobs || [])
          }
        } else {
          throw new Error('Job not found')
        }
      } catch (error) {
        console.error('Error fetching job details:', error)
        toast.error('Failed to load job details')
        router.push('/jobs')
      } finally {
        setLoading(false)
      }
    }

    fetchJobDetails()
  }, [id, router])

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-2xl font-semibold mb-4">Job not found</h2>
        <Link href="/jobs" className="text-blue-600 hover:underline">
          Back to job listings
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Back button */}
        <div className="mb-6">
          <Link href="/jobs" className="flex items-center text-blue-600 hover:text-blue-800 group">
            <div className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200 group-hover:bg-blue-100">
              <ArrowLeft className="w-5 h-5" />
            </div>
          </Link>
        </div>

        {/* Main job details */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-8">
            {/* Job header */}
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{job.title}</h1>
                <h2 className="text-xl text-gray-700 mb-4">{job.company_name}</h2>
                
                {/* Enhanced information grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                  {/* Location */}
                  <div className="flex items-start">
                    <MapPin className="w-5 h-5 mr-2 mt-0.5 text-blue-500 flex-shrink-0" />
                    <div>
                      <div className="text-gray-600">
                        {[job.city?.name, job.state?.name, job.country?.name]
                          .filter(Boolean)
                          .join(', ')}
                      </div>
                      {job.address && (
                        <div className="text-sm text-gray-500 mt-1">
                          {job.address}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Salary */}
                  {job.salary && (
                    <div className="flex items-center">
                      <DollarSign className="w-5 h-5 mr-2 text-green-500 flex-shrink-0" />
                      <span className="text-gray-600">{job.salary}</span>
                    </div>
                  )}

                  {/* Posted Date */}
                  <div className="flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-blue-500 flex-shrink-0" />
                    <span className="text-gray-600">Posted: {formatDate(job.posted_date)}</span>
                  </div>

                  {/* Pincode */}
                  {job.pincode && (
                    <div className="flex items-center">
                      <Hash className="w-5 h-5 mr-2 text-orange-500 flex-shrink-0" />
                      <span className="text-gray-600">Pincode: {job.pincode}</span>
                    </div>
                  )}

                  {/* Source */}
                  {job.source && (
                    <div className="flex items-center">
                      <Globe className="w-5 h-5 mr-2 text-teal-500 flex-shrink-0" />
                      <span className="text-gray-600">Source: {job.source}</span>
                    </div>
                  )}

                  {/* Experience */}
                  <div className="flex items-center">
                    <Briefcase className="w-5 h-5 mr-2 text-purple-500 flex-shrink-0" />
                    <span className="text-gray-600">
                      {job.experience_required || '0'} years experience
                    </span>
                  </div>

                  {/* Author */}
                  {job.author?.name && (
                    <div className="flex items-center">
                      <User className="w-5 h-5 mr-2 text-indigo-500 flex-shrink-0" />
                      <span className="text-gray-600">Posted by: {job.author.name}</span>
                    </div>
                  )}
                </div>
                
                {/* Job categories */}
                <div className="flex flex-wrap gap-2 mb-6">
                  {job.categories?.map(category => (
                    <span 
                      key={category.id} 
                      className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Action buttons */}
              <div className="flex flex-col gap-3">
                <a
                  href={`mailto:${job.application_email}`}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-center transition-colors"
                >
                  Apply Now
                </a>
                
                <div className="flex gap-2">
                  {job.website && (
                    <a 
                      href={job.website} 
                      target="_blank"
                      rel="noopener noreferrer" 
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Job Posting
                    </a>
                  )}
                  {job.company_website && (
                    <a 
                      href={job.company_website} 
                      target="_blank"
                      rel="noopener noreferrer" 
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                    >
                      Company Site
                    </a>
                  )}
                </div>
              </div>
            </div>
            
            {/* Job description */}
            <div className="border-t pt-6">
              <h3 className="text-xl font-semibold mb-4">Job Description</h3>
              <div 
                className="prose max-w-none text-gray-700"
                dangerouslySetInnerHTML={{ __html: job.full_description || job.summary }}
              />
              
              {/* Bottom description */}
              {job.bottom_description && (
                <div className="mt-8">
                  <h3 className="text-xl font-semibold mb-4">About the Company</h3>
                  <div 
                    className="prose max-w-none text-gray-700"
                    dangerouslySetInnerHTML={{ __html: job.bottom_description }}
                  />
                </div>
              )}
              
              {/* Skills */}
              {job.skills_required && (
                <div className="mt-8">
                  <h3 className="text-xl font-semibold mb-4">Skills Required</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills_required.split(',').map((skill, index) => (
                      <span key={index} className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                        {skill.trim()}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Application deadline */}
              {job.last_date_to_apply && (
                <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-medium text-yellow-800 mb-1">Application Deadline</h4>
                  <p className="text-yellow-700">{formatDate(job.last_date_to_apply)}</p>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {/* Related jobs */}
        {relatedJobs.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Related Jobs</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedJobs.filter(j => j.id !== job.id).slice(0, 3).map(relatedJob => (
                <div key={relatedJob.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="p-6">
                    <h3 className="text-lg font-semibold mb-2">{relatedJob.title}</h3>
                    <p className="text-gray-700 mb-3">{relatedJob.company_name}</p>
                    
                    <div className="flex items-center text-gray-600 mb-3">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>
                        {[relatedJob.city?.name, relatedJob.state?.name]
                          .filter(Boolean)
                          .join(', ')}
                      </span>
                    </div>
                    
                    <div className="flex items-center text-gray-500 text-sm mb-4">
                      <Clock className="w-4 h-4 mr-1" />
                      <span>Posted: {formatDate(relatedJob.posted_date)}</span>
                    </div>
                    
                    <Link 
                      href={`/jobs/${relatedJob.id}`}
                      className="inline-block text-blue-600 hover:text-blue-800 font-medium"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default JobDetailPage