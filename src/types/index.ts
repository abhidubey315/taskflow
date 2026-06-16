export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed';
export type RecurringType = 'none' | 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Category {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  notes?: string;
  status: TaskStatus;
  priority: Priority;
  category_id?: string;
  due_date?: string;
  due_time?: string;
  reminder?: string;
  recurring_type: RecurringType;
  recurring_interval?: number;
  attachments?: string[];
  completed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: string;
  task_id?: string;
  title: string;
  message: string;
  type: 'reminder' | 'overdue' | 'summary' | 'info';
  is_read: boolean;
  scheduled_for?: string;
  created_at: string;
}

export interface PomodoroSession {
  id: string;
  task_id?: string;
  duration_minutes: number;
  started_at: string;
  completed_at?: string;
  type: 'work' | 'short_break' | 'long_break';
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  today: number;
  thisWeek: number;
  productivity: number;
}

export interface WeeklyStats {
  day: string;
  completed: number;
  pending: number;
}

export interface MonthlyStats {
  week: string;
  completed: number;
  pending: number;
}

export const DEFAULT_CATEGORIES: Omit<Category, 'id' | 'created_at'>[] = [
  { name: 'Work', color: '#3B82F6' },
  { name: 'Personal', color: '#10B981' },
  { name: 'Health', color: '#F59E0B' },
  { name: 'Finance', color: '#8B5CF6' },
  { name: 'Learning', color: '#EC4899' },
];

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bgColor: string }> = {
  low: { label: 'Low', color: 'text-blue-700 dark:text-blue-400', bgColor: 'bg-blue-100 dark:bg-blue-900/30' },
  medium: { label: 'Medium', color: 'text-amber-700 dark:text-amber-400', bgColor: 'bg-amber-100 dark:bg-amber-900/30' },
  high: { label: 'High', color: 'text-orange-700 dark:text-orange-400', bgColor: 'bg-orange-100 dark:bg-orange-900/30' },
  urgent: { label: 'Urgent', color: 'text-red-700 dark:text-red-400', bgColor: 'bg-red-100 dark:bg-red-900/30' },
};

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string }> = {
  todo: { label: 'To Do', color: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300' },
  in_progress: { label: 'In Progress', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400' },
  review: { label: 'Review', color: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400' },
  completed: { label: 'Completed', color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' },
};
