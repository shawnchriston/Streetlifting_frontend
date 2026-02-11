'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient, Meet } from '@/lib/api';

export default function Home() {
  const [meets, setMeets] = useState<Meet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiClient.getMeets()
      .then(response => setMeets(response.data))
      .catch(error => console.error('Error fetching meets:', error))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8">Loading meets...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Streetlifting Meet Manager</h1>
          <Link
            href="/meets/new"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Create New Meet
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {meets.map(meet => (
            <div key={meet.id} className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold mb-2">{meet.name}</h2>
              <p className="text-gray-600 mb-1">📅 {new Date(meet.date).toLocaleDateString()}</p>
              <p className="text-gray-600 mb-4">📍 {meet.venue}</p>
              <div className="flex gap-2">
                <Link
                  href={`/meets/${meet.id}`}
                  className="text-blue-600 hover:text-blue-800"
                >
                  View Details
                </Link>
                <Link
                  href={`/meets/${meet.id}/events`}
                  className="text-green-600 hover:text-green-800"
                >
                  Manage Events
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}