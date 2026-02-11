'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, Event } from '@/lib/api';

export default function ManageEvents() {
  const params = useParams();
  const meetId = params.id as string;
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    maxAttempts: 3,
    rules: {},
  });

  useEffect(() => {
    fetchEvents();
  }, [meetId]);

  const fetchEvents = async () => {
    try {
      const response = await apiClient.getEventsByMeet(meetId);
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.createEvent({
        ...formData,
        meetId,
        rules: JSON.parse(JSON.stringify(formData.rules)), // Ensure it's serializable
      });
      setFormData({ name: '', code: '', maxAttempts: 3, rules: {} });
      setShowForm(false);
      fetchEvents();
    } catch (error) {
      console.error('Error creating event:', error);
      alert('Error creating event');
    }
  };

  if (loading) return <div className="p-8">Loading events...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href={`/meets/${meetId}`} className="text-blue-600 hover:text-blue-800">← Back to Meet</Link>
        </div>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Events</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
          >
            {showForm ? 'Cancel' : 'Add Event'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Add New Event</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Event Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Event Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Max Attempts</label>
                <input
                  type="number"
                  value={formData.maxAttempts}
                  onChange={(e) => setFormData({...formData, maxAttempts: parseInt(e.target.value)})}
                  className="w-full border rounded px-3 py-2"
                  min="1"
                  max="10"
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Create Event
              </button>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Events</h2>
            {events.length === 0 ? (
              <p className="text-gray-500">No events yet. Add your first event above.</p>
            ) : (
              <div className="space-y-4">
                {events.map(event => (
                  <div key={event.id} className="border rounded p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold">{event.name}</h3>
                        <p className="text-sm text-gray-600">Code: {event.code}</p>
                        <p className="text-sm text-gray-600">Max Attempts: {event.maxAttempts}</p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href={`/meets/${meetId}/events/${event.id}/attempts`}
                          className="text-blue-600 hover:text-blue-800 text-sm"
                        >
                          View Attempts
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}