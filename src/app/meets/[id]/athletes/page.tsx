'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, Athlete, Event } from '@/lib/api';

export default function ManageAthletes() {
  const params = useParams();
  const meetId = params.id as string;
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bodyweight: 0,
    openingWeights: {} as Record<string, number>,
  });

  useEffect(() => {
    fetchData();
  }, [meetId]);

  const fetchData = async () => {
    try {
      const [athletesResponse, eventsResponse] = await Promise.all([
        apiClient.getAthletesByMeet(meetId),
        apiClient.getEventsByMeet(meetId)
      ]);
      setAthletes(athletesResponse.data);
      setEvents(eventsResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const athleteResponse = await apiClient.createAthlete({
        name: formData.name,
        bodyweight: formData.bodyweight,
        meetId,
      });

      // Create first attempts for each event
      const attemptPromises = events.map(event =>
        apiClient.createAttempt({
          athleteId: athleteResponse.data.id,
          eventId: event.id,
          meetId,
          attemptNumber: 1,
          weight: formData.openingWeights[event.id] || 0,
          status: 'PENDING',
          judgeReason: '',
        })
      );

      await Promise.all(attemptPromises);

      setFormData({ name: '', bodyweight: 0, openingWeights: {} });
      setShowForm(false);
      fetchData();
    } catch (error) {
      console.error('Error creating athlete:', error);
      alert('Error creating athlete');
    }
  };

  if (loading) return <div className="p-8">Loading athletes...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <Link href={`/meets/${meetId}`} className="text-blue-600 hover:text-blue-800">← Back to Meet</Link>
        </div>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Manage Athletes</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700"
          >
            {showForm ? 'Cancel' : 'Add Athlete'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <h2 className="text-xl font-semibold mb-4">Add New Athlete</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Athlete Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border rounded px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Bodyweight (kg)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={formData.bodyweight}
                    onChange={(e) => setFormData({...formData, bodyweight: parseFloat(e.target.value)})}
                    className="w-full border rounded px-3 py-2"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Opening Weights (kg)</label>
                <div className="grid grid-cols-2 gap-4">
                  {events.map(event => (
                    <div key={event.id}>
                      <label className="block text-sm text-gray-600 mb-1">{event.name}</label>
                      <input
                        type="number"
                        step="0.5"
                        value={formData.openingWeights[event.id] || ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          openingWeights: {
                            ...formData.openingWeights,
                            [event.id]: parseFloat(e.target.value) || 0
                          }
                        })}
                        className="w-full border rounded px-3 py-2"
                        min="0"
                        placeholder="0"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
              >
                Create Athlete
              </button>
            </form>
          </div>
        )}

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h2 className="text-xl font-semibold mb-4">Athletes</h2>
            {athletes.length === 0 ? (
              <p className="text-gray-500">No athletes yet. Add your first athlete above.</p>
            ) : (
              <div className="space-y-4">
                {athletes.map(athlete => (
                  <div key={athlete.id} className="border rounded p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold">{athlete.name}</h3>
                        <p className="text-sm text-gray-600">Bodyweight: {athlete.bodyweight}kg</p>
                      </div>
                      <div className="flex gap-2">
                        <Link
                          href={`/meets/${meetId}/athletes/${athlete.id}/attempts`}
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