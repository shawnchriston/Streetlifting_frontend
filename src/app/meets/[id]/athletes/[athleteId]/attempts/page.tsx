'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, Attempt, Athlete } from '@/lib/api';

export default function AthleteAttempts() {
  const params = useParams();
  const meetId = params.id as string;
  const athleteId = params.athleteId as string;
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const attemptsResponse = await apiClient.getAttemptsByAthlete(athleteId);
        setAttempts(attemptsResponse.data);

        // Get athlete details if needed
        // For now, we can get it from the attempts
        if (attemptsResponse.data.length > 0) {
          setAthlete(attemptsResponse.data[0].athlete || null);
        }
      } catch (error) {
        console.error('Error fetching attempts:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [athleteId]);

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
          <Link href={`/meets/${meetId}/athletes`} className="text-blue-600 hover:text-blue-800">← Back to Athletes</Link>
        </div>

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Attempts</h1>
            {athlete && <p className="text-gray-600 mt-2">Athlete: {athlete.name}</p>}
          </div>
          <Link
            href={`/meets/${meetId}/attempts/new?athleteId=${athleteId}`}
            className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
          >
            Record Attempt
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            {attempts.length === 0 ? (
              <p className="text-gray-500">No attempts recorded for this athlete yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Event</th>
                      <th className="text-left py-2">Attempt #</th>
                      <th className="text-left py-2">Weight (kg)</th>
                      <th className="text-left py-2">Status</th>
                      <th className="text-left py-2">Judge Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attempts.map(attempt => (
                      <tr key={attempt.id} className="border-b">
                        <td className="py-2">{attempt.event?.name || 'Unknown'}</td>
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