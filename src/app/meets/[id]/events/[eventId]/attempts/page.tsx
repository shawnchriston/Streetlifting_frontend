'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, Attempt, Event } from '@/lib/api';

export default function EventAttempts() {
  const params = useParams();
  const meetId = params.id as string;
  const eventId = params.eventId as string;
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attemptsResponse] = await Promise.all([
          apiClient.getAttemptsByEvent(eventId)
        ]);
        setAttempts(attemptsResponse.data);
        // Note: Would need to get event details, but for now assume we have it
      } catch (error) {
        console.error('Error fetching attempts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [eventId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'GOOD': return 'text-green-600';
      case 'NOLIFT': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  if (loading) return <div className="p-8">Loading attempts...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href={`/meets/${meetId}/events`} className="text-blue-600 hover:text-blue-800">← Back to Events</Link>
        </div>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Event Attempts</h1>
          <Link
            href={`/meets/${meetId}/attempts/new?eventId=${eventId}`}
            className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
          >
            Record Attempt
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            {attempts.length === 0 ? (
              <p className="text-gray-500">No attempts recorded for this event yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Athlete</th>
                      <th className="text-left py-2">Attempt #</th>
                      <th className="text-left py-2">Weight (kg)</th>
                      <th className="text-left py-2">Status</th>
                      <th className="text-left py-2">Judge Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map(attempt => (
                      <tr key={attempt.id} className="border-b">
                        <td className="py-2">{attempt.athlete?.name || 'Unknown'}</td>
                        <td className="py-2">{attempt.attemptNumber}</td>
                        <td className="py-2">{attempt.weight}</td>
                        <td className={`py-2 font-semibold ${getStatusColor(attempt.status)}`}>
                          {attempt.status}
                        </td>
                        <td className="py-2">{attempt.judgeReason || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}