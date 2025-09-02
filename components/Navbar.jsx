'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect, useRef, useMemo } from 'react';
import { useAuth } from '@/context/AuthContext';
import ProfileDropdown from './ProfileDropdown';
import { debounce } from 'lodash';

export default function Navbar() {
  const [visibleLinks, setVisibleLinks] = useState([]);
  const [hiddenLinks, setHiddenLinks] = useState([]);
  const [isMoreDropdownOpen, setIsMoreDropdownOpen] = useState(false);
  const [isEducationDropdownOpen, setIsEducationDropdownOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [linksCalculated, setLinksCalculated] = useState(false);
  
  const navRef = useRef(null);
  const educationDropdownRef = useRef(null);
  const educationButtonRef = useRef(null);
  const moreDropdownRef = useRef(null);
  const moreButtonRef = useRef(null);
  const testerRef = useRef(null);
  const { user } = useAuth();

  const allLinks = [
    { name: 'Home', href: '/' },
    {
      name: 'Education',
      href: '#',
      dropdown: [
        { name: 'Admissions', href: '#' },
        { name: 'Learn English', href: '#' },
        { name: 'Institutes', href: '#' },
        { name: 'Universities', href: '/universities' },
        { name: 'Colleges', href: '/colleges' },
        { name: 'Courses', href: '/courses' },
        { name: 'Schools', href: '#' },
        { name: 'Practice Tests', href: '#' },
        { name: 'Study Abroad', href: '#' }
      ]
    },
    { name: 'Knowledge Center', href: '#' },
    { name: 'Forum', href: '#' },
    { name: 'Articles', href: '#' },
    { name: 'Ask Experts', href: '#' },
    { name: 'Jobs', href: '/jobs' },
    { name: 'Reviews', href: '#' },
    { name: 'Study Abroad Consultants', href: '#' },
    { name: 'Social Hub', href: '#' },
    { name: 'New Posts', href: '#' },
    { name: 'Post Content', href: '#' },
  ];

  useEffect(() => {
    setIsClient(true);
    
    // Create tester element once
    testerRef.current = document.createElement('div');
    testerRef.current.style.position = 'absolute';
    testerRef.current.style.visibility = 'hidden';
    testerRef.current.style.whiteSpace = 'nowrap';
    testerRef.current.style.fontSize = '14px';
    document.body.appendChild(testerRef.current);
    
    return () => {
      if (testerRef.current) {
        document.body.removeChild(testerRef.current);
      }
    };
  }, []);

  const calculateLinks = useMemo(() => debounce(() => {
    if (!isClient || !navRef.current || !testerRef.current) return;

    const navWidth = navRef.current.offsetWidth;
    const searchWidth = 200;
    const availableWidth = navWidth - searchWidth - 120;

    let totalWidth = 0;
    const tempVisible = [];
    const tempHidden = [];

    for (const link of allLinks) {
      testerRef.current.textContent = link.name;
      const linkWidth = testerRef.current.offsetWidth + (link.dropdown ? 48 : 32);
      
      if (totalWidth + linkWidth <= availableWidth) {
        tempVisible.push(link);
        totalWidth += linkWidth;
      } else {
        tempHidden.push(link);
      }
    }

    setVisibleLinks(tempVisible);
    setHiddenLinks(tempHidden);
    setLinksCalculated(true);
  }, 100), [isClient]);

  useEffect(() => {
    if (!isClient) return;

    calculateLinks();
    window.addEventListener('resize', calculateLinks);
    
    return () => {
      calculateLinks.cancel();
      window.removeEventListener('resize', calculateLinks);
    };
  }, [isClient, calculateLinks]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (educationDropdownRef.current && !educationDropdownRef.current.contains(event.target) &&
          educationButtonRef.current && !educationButtonRef.current.contains(event.target)) {
        setIsEducationDropdownOpen(false);
      }
      
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(event.target) &&
          moreButtonRef.current && !moreButtonRef.current.contains(event.target)) {
        setIsMoreDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <>
      <nav className="bg-white border-gray-200">
        <div className="flex justify-between items-center mx-auto max-w-screen-xl p-4">
          <Link href="/" className="flex items-center space-x-3">
            <Image 
              src="/logo1.png" 
              className="h-16" 
              alt="Logo" 
              width={150} 
              height={32} 
              priority
            />
          </Link>
          
          <div className="flex items-center space-x-6">
            {user ? (
              <ProfileDropdown user={user} />
            ) : (
              <>
                <Link href="/auth/register" className="text-sm text-blue-600 hover:underline">
                  Sign Up
                </Link>
                <Link href="/auth/login" className="text-sm text-blue-600 hover:underline">
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      <nav className="bg-gray-50 relative pe-36" ref={navRef}>
        <div className="max-w-screen-xl px-4 py-3 mx-auto">
          <div className="flex items-center justify-between">
            <ul className="flex flex-row font-medium space-x-8 text-sm">
              {(isClient && linksCalculated ? visibleLinks : allLinks).map((link) => (
                <li key={link.name} className="relative">
                  {link.dropdown ? (
                    <div className="relative">
                      <button
                        ref={educationButtonRef}
                        onClick={() => setIsEducationDropdownOpen(!isEducationDropdownOpen)}
                        className="text-gray-900 hover:underline flex items-center"
                      >
                        {link.name}
                        <svg 
                          className={`ml-1 w-4 h-4 transition-transform ${isEducationDropdownOpen ? 'rotate-180' : ''}`}
                          fill="none" 
                          stroke="currentColor" 
                          viewBox="0 0 24 24"
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                      
                      {isEducationDropdownOpen && (
                        <div
                          ref={educationDropdownRef}
                          className="absolute z-10 left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1"
                        >
                          {link.dropdown.map((subLink) => (
                            <Link
                              key={subLink.name}
                              href={subLink.href}
                              className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                              onClick={() => setIsEducationDropdownOpen(false)}
                            >
                              {subLink.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <Link 
                      href={link.href} 
                      className="text-gray-900 hover:underline whitespace-nowrap"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}

              {isClient && linksCalculated && hiddenLinks.length > 0 && (
                <li className="relative">
                  <button
                    ref={moreButtonRef}
                    onClick={() => setIsMoreDropdownOpen(!isMoreDropdownOpen)}
                    className="flex items-center text-gray-900 hover:underline text-sm font-medium"
                  >
                    More
                    <svg 
                      className={`ml-1 w-4 h-4 transition-transform ${isMoreDropdownOpen ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {isMoreDropdownOpen && (
                    <div
                      ref={moreDropdownRef}
                      className="absolute z-10 left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1"
                    >
                      {hiddenLinks.map((link) => (
                        <Link
                          key={link.name}
                          href={link.href}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          onClick={() => setIsMoreDropdownOpen(false)}
                        >
                          {link.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              )}
            </ul>

            <div className="relative ml-auto ms-5">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
                  <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z"/>
                </svg>
              </div>
              <input
                type="text"
                className="block w-48 min-w-48 p-2 pl-10 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Search..."
              />
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}