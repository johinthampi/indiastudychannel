'use client';
import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-xl font-medium text-gray-700">Please login to view your profile</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white mt-5">
      <div className="w-full">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-8 text-white">
          <div className="container mx-auto flex items-center space-x-6">
            <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-blue-600 text-4xl font-bold">
              {user.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-bold">{user.name}</h1>
              <p className="text-blue-100 text-lg">{user.email}</p>
              <span className="inline-block mt-2 px-4 py-1 bg-blue-700 rounded-full text-sm font-medium">
                {user.role}
              </span>
            </div>
          </div>
        </div>
        <div className="container mx-auto py-8 px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-medium text-gray-900 mb-6">Personal Information</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-medium text-lg">{user.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium text-lg">{user.email}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Phone</p>
                  <p className="font-medium text-lg">{user.phone || 'Not provided'}</p>
                </div>
              </div>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-medium text-gray-900 mb-6">Account Details</h2>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500">Member Since</p>
                  <p className="font-medium text-lg">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Last Updated</p>
                  <p className="font-medium text-lg">
                    {new Date(user.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">User ID</p>
                  <p className="font-medium">{user.id}</p>
                </div>
              </div>
            </div>
          </div>
          {user.role === 'admin' && (
            <div className="mt-8 bg-blue-50 p-6 rounded-lg border border-blue-100">
              <h2 className="text-xl font-medium text-blue-800 mb-3">Admin Privileges</h2>
              <p className="text-sm text-blue-700">
                You have access to administrative features on this platform.
              </p>
              <Link
                href="/admin"
                className="inline-block mt-4 px-5 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                Go to Admin Dashboard
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}