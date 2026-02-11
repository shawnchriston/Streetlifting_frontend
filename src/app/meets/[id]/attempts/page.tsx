'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, Attempt, MeetEvent, Athlete } from '@/lib/api';

export default function ViewAttempts() {
  const params = useParams();
  const meetId = params.id as string;
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [events, setEvents] = useState<MeetEvent[]>([]);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingWeight, setEditingWeight] = useState<string | null>(null);
  const [weightInput, setWeightInput] = useState<string>('');
  const [judgingAttempt, setJudgingAttempt] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, [meetId]);

  const fetchData = async () => {
    try {
      const [attemptsResponse, eventsResponse, athletesResponse] = await Promise.all([
        apiClient.getAttemptsByMeet(meetId),
        apiClient.getEventsByMeet(meetId),
        apiClient.getAthletesByMeet(meetId)
      ]);
      setAttempts(attemptsResponse.data);
      setEvents(eventsResponse.data);
      setAthletes(athletesResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateAttemptStatus = async (attemptId: string, status: 'GOOD' | 'NOLIFT') => {
    console.log('Updating attempt:', attemptId, 'to status:', status);
    try {
      // Find the attempt before updating
      const attemptToUpdate = attempts.find(a => a.id === attemptId);
      if (!attemptToUpdate) {
        console.error('Attempt not found:', attemptId);
        alert('Attempt not found');
        return;
      }

      console.log('Found attempt to update:', attemptToUpdate);

      // Update the attempt status
      console.log('Calling API to update status...');
      await apiClient.updateAttempt(attemptId, { status });
      console.log('Status updated successfully');

      // Get fresh attempts data
      console.log('Fetching fresh attempts data...');
      const allAttemptsResponse = await apiClient.getAttemptsByMeet(meetId);
      const allAttempts = allAttemptsResponse.data;
      console.log('Fetched', allAttempts.length, 'attempts');

      // Get all attempts for this athlete and event
      const athleteEventAttempts = allAttempts.filter(
        a => a.athleteId === attemptToUpdate.athleteId && a.eventId === attemptToUpdate.eventId
      );
      console.log('Found', athleteEventAttempts.length, 'attempts for this athlete/event');

      // Find the event to get maxAttempts
      const event = events.find(e => e.id === attemptToUpdate.eventId);
      const maxAttempts = event?.maxAttempts || 3;
      console.log('Max attempts for event:', maxAttempts);

      // Get the highest attempt number for this athlete/event
      const attemptNumbers = athleteEventAttempts.map(a => a.attemptNumber);
      const currentMaxAttempt = attemptNumbers.length > 0 ? Math.max(...attemptNumbers) : 0;
      console.log('Current max attempt number:', currentMaxAttempt);

      // Check if we should create the next attempt
      if (currentMaxAttempt < maxAttempts) {
        console.log('Creating next attempt...');
        try {
          await apiClient.createAttempt({
            athleteId: attemptToUpdate.athleteId,
            eventId: attemptToUpdate.eventId,
            meetId: attemptToUpdate.meetId,
            attemptNumber: currentMaxAttempt + 1,
            weight: attemptToUpdate.weight,
            status: 'PENDING',
            judgeReason: '',
          });
          console.log('Next attempt created successfully');
        } catch (createError) {
          console.error('Error creating next attempt:', createError);
          // Don't fail the whole operation if creating next attempt fails
          alert('Status updated, but failed to create next attempt. Please refresh the page.');
          return; // Exit early without refreshing
        }
      } else {
        console.log('Max attempts reached, not creating next attempt');
      }

      // Refresh the UI
      console.log('Refreshing UI...');
      await fetchData();
      console.log('UI refreshed');
    } catch (error) {
      console.error('Error updating attempt:', error);
      alert('Error updating attempt status. Please check the console for details.');
    }
  };

  const startEditingWeight = (attemptId: string, currentWeight: number) => {
    setEditingWeight(attemptId);
    setWeightInput(currentWeight.toString());
  };

  const saveWeight = async (attemptId: string) => {
    try {
      const newWeight = parseFloat(weightInput);
      if (isNaN(newWeight) || newWeight < 0) {
        alert('Please enter a valid weight');
        return;
      }
      
      await apiClient.updateAttempt(attemptId, { weight: newWeight });
      setEditingWeight(null);
      setWeightInput('');
      await fetchData();
    } catch (error) {
      console.error('Error updating weight:', error);
      alert('Error updating weight');
    }
  };

  const cancelEditing = () => {
    setEditingWeight(null);
    setWeightInput('');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'GOOD': return 'text-green-600';
      case 'NOLIFT': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  // Group attempts by athlete and then by event
  const attemptsByAthlete = attempts.reduce((acc, attempt) => {
    const athleteId = attempt.athleteId;
    if (!acc[athleteId]) {
      const athlete = athletes.find(a => a.id === athleteId);
      acc[athleteId] = {
        athlete: athlete,
        events: {}
      };
    }
    
    const eventId = attempt.eventId;
    if (!acc[athleteId].events[eventId]) {
      const event = events.find(e => e.id === eventId);
      acc[athleteId].events[eventId] = {
        event: event,
        attempts: []
      };
    }
    
    acc[athleteId].events[eventId].attempts.push(attempt);
    return acc;
  }, {} as Record<string, { athlete: Athlete | undefined, events: Record<string, { event: MeetEvent | undefined, attempts: Attempt[] }> }>);

  const getAttemptForEventAndNumber = (athleteData: any, eventId: string, attemptNumber: number) => {
    return athleteData.events[eventId]?.attempts.find((a: Attempt) => a.attemptNumber === attemptNumber);
  };

  const getMaxAttemptsForEvent = (eventId: string) => {
    return events.find(e => e.id === eventId)?.maxAttempts || 3;
  };

  const getMaxLiftForAthleteEvent = (athleteData: any, eventId: string) => {
    const eventAttempts = athleteData.events[eventId]?.attempts || [];
    const goodAttempts = eventAttempts.filter((a: Attempt) => a.status === 'GOOD');
    if (goodAttempts.length === 0) return 0;
    return Math.max(...goodAttempts.map((a: Attempt) => a.weight));
  };

  if (loading) return <div className="p-8">Loading attempts...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <Link href={`/meets/${meetId}`} className="text-blue-600 hover:text-blue-800">← Back to Meet</Link>
        </div>

        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold">Attempts</h1>
          <Link
            href={`/meets/${meetId}/attempts/new`}
            className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700"
          >
            Record New Attempt
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            {Object.keys(attemptsByAthlete).length === 0 ? (
              <p className="text-gray-500">No attempts recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2">
                      <th className="text-left py-3 px-4 font-semibold">Athlete</th>
                      {events.map(event => (
                        <React.Fragment key={event.id}>
                          <th className="text-center py-3 px-2 font-semibold min-w-[120px]">
                            {event.name}
                            <div className="text-xs text-gray-500 mt-1">
                              {Array.from({ length: getMaxAttemptsForEvent(event.id) }, (_, i) => (
                                <span key={i} className="inline-block w-6 text-center">{i + 1}</span>
                              ))}
                            </div>
                          </th>
                          <th className="text-center py-3 px-2 font-semibold min-w-[80px]">
                            Max
                          </th>
                        </React.Fragment>
                      ))}
                      <th className="text-center py-3 px-4 font-semibold min-w-[80px]">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(attemptsByAthlete).map(([athleteId, athleteData]) => (
                      <tr key={athleteId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium">
                          {athleteData.athlete?.name || 'Unknown Athlete'}
                        </td>
                        {events.map(event => (
                          <React.Fragment key={event.id}>
                            <td className="py-2 px-1">
                              <div className="flex gap-1 justify-center">
                                {Array.from({ length: getMaxAttemptsForEvent(event.id) }, (_, attemptNum) => {
                                  const attempt = getAttemptForEventAndNumber(athleteData, event.id, attemptNum + 1);
                                  return (
                                    <button
                                      key={attemptNum}
                                      onClick={() => attempt ? setJudgingAttempt(judgingAttempt === attempt.id ? null : attempt.id) : null}
                                      className={`w-8 h-8 text-xs font-bold rounded border-2 transition-colors ${
                                        !attempt
                                          ? 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed'
                                          : attempt.status === 'GOOD'
                                          ? 'bg-green-500 border-green-600 text-white'
                                          : attempt.status === 'NOLIFT'
                                          ? 'bg-red-500 border-red-600 text-white'
                                          : 'bg-blue-500 border-blue-600 text-white hover:bg-blue-600'
                                      }`}
                                      disabled={!attempt}
                                    >
                                      {attempt ? attempt.weight : '-'}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="py-2 px-2 text-center font-semibold text-green-600">
                              {getMaxLiftForAthleteEvent(athleteData, event.id)}
                            </td>
                          </React.Fragment>
                        ))}
                        <td className="py-3 px-4 text-center font-bold text-lg">
                          {events.reduce((total, event) => total + getMaxLiftForAthleteEvent(athleteData, event.id), 0)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                
                {/* Judgment Panel */}
                {judgingAttempt && (
                  <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                    <h3 className="text-lg font-semibold mb-3">Judge Attempt</h3>
                    <div className="flex gap-4 items-center">
                      <div className="text-sm text-gray-600">
                        {(() => {
                          const attempt = attempts.find(a => a.id === judgingAttempt);
                          const event = attempt ? events.find(e => e.id === attempt.eventId) : null;
                          return event ? `${event.name} - Attempt #${attempt?.attemptNumber}` : 'Unknown';
                        })()}
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-sm font-medium">Weight:</label>
                        <input
                          type="number"
                          step="0.5"
                          defaultValue={attempts.find(a => a.id === judgingAttempt)?.weight || ''}
                          onChange={(e) => {
                            const attempt = attempts.find(a => a.id === judgingAttempt);
                            if (attempt) {
                              // Update weight in real-time
                              attempt.weight = parseFloat(e.target.value) || attempt.weight;
                            }
                          }}
                          className="w-20 border rounded px-2 py-1 text-sm"
                          min="0"
                        />
                        <span className="text-sm text-gray-500">kg</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            updateAttemptStatus(judgingAttempt, 'GOOD');
                            setJudgingAttempt(null);
                          }}
                          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 font-medium"
                        >
                          ✓ Good Lift
                        </button>
                        <button
                          onClick={() => {
                            updateAttemptStatus(judgingAttempt, 'NOLIFT');
                            setJudgingAttempt(null);
                          }}
                          className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 font-medium"
                        >
                          ✗ No Lift
                        </button>
                        <button
                          onClick={() => setJudgingAttempt(null)}
                          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}