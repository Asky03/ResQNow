'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Incident } from '@prisma/client';

const Map = dynamic(() => import('./Map'), { ssr: false });

export default function MapView() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      const response = await fetch('/api/incidents');
      const data = await response.json();
      setIncidents(data.incidents);
    } catch (error) {
      console.error('Error fetching incidents:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-gray-500">Loading map...</div>
      </div>
    );
  }

  return <Map incidents={incidents} onIncidentCreated={fetchIncidents} />;
}
