'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { apiClient, Athlete, Event, Attempt } from '@/lib/api';

export default function RecordAttempt() {
  const params = useParams();
  const meetId = params.id as string;
  const router = useRouter();
  const searchParams = useSearchParams();
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    athleteId: searchParams.get('athleteId') || '',
    eventId: searchParams.get('eventId') || '',
    attemptNumber: 1,
    weight: 0,
    status: 'PENDING' as Attempt['status'],
    judgeReason: '',
  });

  useEffect(() => {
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

    fetchData();
  }, [meetId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await apiClient.createAttempt({
        ...formData,
        meetId,
      });
      router.push(`/meets/${meetId}/attempts`);
    } catch (error) {
      console.error('Error recording attempt:', error);
      alert('Error recording attempt');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow p-6">
        <div className="mb-6">
          <Link href={`/meets/${meetId}/attempts`} className="text-blue-600 hover:text-blue-800">← Back to Attempts</Link>
        </div>

        <h1 className="text-2xl font-bold mb-6">Record New Attempt</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Athlete</label>
            <select
              value={formData.athleteId}
              onChange={(e) => setFormData({...formData, athleteId: e.target.value})}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">Select Athlete</option>
              {athletes.map(athlete => (
                <option key={athlete.id} value={athlete.id}>{athlete.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Event</label>
            <select
              value={formData.eventId}
              onChange={(e) => setFormData({...formData, eventId: e.target.value})}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="">Select Event</option>
              {events.map(event => (
                <option key={event.id} value={event.id}>{event.name}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Attempt Number</label>
              <input
                type="number"
                value={formData.attemptNumber}
                onChange={(e) => setFormData({...formData, attemptNumber: parseInt(e.target.value)})}
                className="w-full border rounded px-3 py-2"
                min="1"
                max="10"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Weight (kg)</label>
              <input
                type="number"
                step="0.5"
                value={formData.weight}
                onChange={(e) => setFormData({...formData, weight: parseFloat(e.target.value)})}
                className="w-full border rounded px-3 py-2"
                min="0"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value as Attempt['status']})}
              className="w-full border rounded px-3 py-2"
              required
            >
              <option value="PENDING">Pending</option>
              <option value="GOOD">Good Lift</option>
              <option value="NOLIFT">No Lift</option>
            </select>
          </div>

          {formData.status === 'NOLIFT' && (
            <div>
              <label className="block text-sm font-medium mb-1">Judge Reason</label>
              <textarea
                value={formData.judgeReason}
                onChange={(e) => setFormData({...formData, judgeReason: e.target.value})}
                className="w-full border rounded px-3 py-2"
                rows={3}
                placeholder="Reason for no lift..."
              />
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-orange-600 text-white py-2 rounded hover:bg-orange-700 disabled:opacity-50"
          >
            {submitting ? 'Recording...' : 'Record Attempt'}
          </button>
        </form>
      </div>
    </div>
  );
}