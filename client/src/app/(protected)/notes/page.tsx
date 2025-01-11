'use client';

import { useState, useEffect } from 'react';
import apiService from '@/lib/api';

export default function Notes() {
  const [notes, setNotes] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        // You'll need to add this endpoint to your API service
        const response = await apiService.tenants.getNotes();
        setNotes(response.data || []);
      } catch (err) {
        console.error('Error fetching notes:', err);
        setError('Failed to load notes');
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotes();
  }, []);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  return <pre>{JSON.stringify(notes, null, 2)}</pre>;
}