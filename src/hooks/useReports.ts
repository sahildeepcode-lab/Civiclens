import { useEffect, useState } from 'react';
import { reportStore } from '@/services/reportService';
import { notificationStore } from '@/services/notificationService';
import type { Report, User } from '@/types';

export function useReports(): Report[] {
  const [reports, setReports] = useState<Report[]>(() => reportStore.getAll());
  useEffect(() => reportStore.subscribe(() => setReports(reportStore.getAll())), []);
  return reports;
}

export function useUsers(): User[] {
  const [users, setUsers] = useState<User[]>(() => reportStore.getUsers());
  useEffect(() => reportStore.subscribe(() => setUsers(reportStore.getUsers())), []);
  return users;
}
