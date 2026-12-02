import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WorkoutLog } from '@/types/workout';

const STORAGE_KEY = 'workout_logs';

function makeId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function sortByDateDesc(logs: WorkoutLog[]): WorkoutLog[] {
  return [...logs].sort(
    (a, b) => b.date.localeCompare(a.date) || (b.created_at ?? '').localeCompare(a.created_at ?? '')
  );
}

async function readAll(): Promise<WorkoutLog[]> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as WorkoutLog[]) : [];
    return Array.isArray(parsed) ? sortByDateDesc(parsed) : [];
  } catch {
    return [];
  }
}

async function writeAll(logs: WorkoutLog[]): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
}

export function useHistory() {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const all = await readAll();
      setLogs(all.slice(0, 50));
    } catch {
      setError('Failed to load workout history');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const saveLog = useCallback(
    async (log: Omit<WorkoutLog, 'id' | 'created_at'>) => {
      try {
        const entry: WorkoutLog = { ...log, id: makeId(), created_at: new Date().toISOString() };
        const all = await readAll();
        await writeAll([entry, ...all]);
        setLogs((prev) => sortByDateDesc([entry, ...prev]).slice(0, 50));
        return { error: null };
      } catch {
        const message = 'Failed to save workout log';
        setError(message);
        return { error: { message } };
      }
    },
    []
  );

  return { logs, loading, error, saveLog, refetch: fetchLogs };
}
