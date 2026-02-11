'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, Meet, Event, Athlete } from '@/lib/api';

export default function MeetDetails() {
  const params = useParams();
  const meetId = params.id as string;
  const [meet, setMeet] = useState<Meet | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [meetResponse, eventsResponse, athletesResponse] = await Promise.all([
          apiClient.getMeet(meetId),
          apiClient.getEventsByMeet(meetId),
          apiClient.getAthletesByMeet(meetId)
        ]);
        setMeet(meetResponse.data);
        setEvents(eventsResponse.data);
        setAthletes(athletesResponse.data);
      } catch (error) {
        console.error('Error fetching meet details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [meetId]);

  if (loading) return <div className="p-8">Loading meet details...</div>;
  if (!meet) return <div className="p-8">Meet not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-blue-600 hover:text-blue-800">← Back to Meets</Link>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h1 className="text-3xl font-bold mb-4">{meet.name}</h1>
          <p className="text-gray-600 mb-2">📅 {new Date(meet.date).toLocaleDateString()}</p>
          <p className="text-gray-600 mb-2">📍 {meet.venue}</p>
          <p className="text-gray-600">Status: {meet.isActive ? 'Active' : 'Inactive'}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Events</h2>
              <Link
                href={`/meets/${meetId}/events`}
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                Manage Events
              </Link>
            </div>
            {events.length === 0 ? (
              <p className="text-gray-500">No events yet</p>
            ) : (
              <ul className="space-y-2">
                {events.map(event => (
                  <li key={event.id} className="flex justify-between items-center">
                    <span>{event.name} ({event.code})</span>
                    <span className="text-sm text-gray-500">Max attempts: {event.maxAttempts}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">Athletes</h2>
              <Link
                href={`/meets/${meetId}/athletes`}
                className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
              >
                Manage Athletes
              </Link>
            </div>
            {athletes.length === 0 ? (
              <p className="text-gray-500">No athletes yet</p>
            ) : (
              <ul className="space-y-2">
                {athletes.map(athlete => (
                  <li key={athlete.id} className="flex justify-between items-center">
                    <span>{athlete.name}</span>
                    <span className="text-sm text-gray-500">{athlete.bodyweight}kg</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex gap-4">
            <Link
              href={`/meets/${meetId}/attempts`}
              className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
            >
              View Attempts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}