import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Task, Category, Notification, TaskStats } from '../types';

interface AppState {
  tasks: Task[];
  categories: Category[];
  notifications: Notification[];
  stats: TaskStats;
  theme: 'light' | 'dark' | 'system';
  sidebarOpen: boolean;

  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  setCategories: (categories: Category[]) => void;
  addCategory: (category: Category) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  setNotifications: (notifications: Notification[]) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;
  clearNotifications: () => void;
  setStats: (stats: TaskStats) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleSidebar: () => void;
  clearAllData: () => void;
}

const initialStats: TaskStats = {
  total: 0,
  completed: 0,
  pending: 0,
  overdue: 0,
  today: 0,
  thisWeek: 0,
  productivity: 0,
};

const defaultCategories: Category[] = [
  { id: '1', name: 'Work', color: '#3B82F6', created_at: new Date().toISOString() },
  { id: '2', name: 'Personal', color: '#10B981', created_at: new Date().toISOString() },
  { id: '3', name: 'Health', color: '#F59E0B', created_at: new Date().toISOString() },
  { id: '4', name: 'Finance', color: '#8B5CF6', created_at: new Date().toISOString() },
  { id: '5', name: 'Learning', color: '#EC4899', created_at: new Date().toISOString() },
];

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      tasks: [],
      categories: defaultCategories,
      notifications: [],
      stats: initialStats,
      theme: 'system',
      sidebarOpen: false,

      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
      })),
      setCategories: (categories) => set({ categories }),
      addCategory: (category) => set((state) => ({
        categories: [...state.categories, category],
      })),
      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      })),
      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter((c) => c.id !== id),
      })),
      setNotifications: (notifications) => set({ notifications }),
      addNotification: (notification) => set((state) => ({
        notifications: [notification, ...state.notifications],
      })),
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, is_read: true } : n
        ),
      })),
      clearNotifications: () => set({ notifications: [] }),
      setStats: (stats) => set({ stats }),
      setTheme: (theme) => set({ theme }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      clearAllData: () => set({
        tasks: [],
        categories: defaultCategories,
        notifications: [],
        stats: initialStats,
      }),
    }),
    {
      name: 'taskflow-offline-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

// Calculate stats from tasks
export function calculateStats(tasks: Task[]): TaskStats {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay() + 1);

  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const total = tasks.length;
  const completed = tasks.filter(t => t.status === 'completed').length;
  const pending = total - completed;
  const overdue = tasks.filter(t => {
    if (!t.due_date || t.status === 'completed') return false;
    const dueDate = new Date(t.due_date);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate < today;
  }).length;

  const todayTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'completed') return false;
    const dueDate = new Date(t.due_date);
    dueDate.setHours(0, 0, 0, 0);
    return dueDate.getTime() === today.getTime();
  }).length;

  const thisWeekTasks = tasks.filter(t => {
    if (!t.due_date || t.status === 'completed') return false;
    const dueDate = new Date(t.due_date);
    return dueDate >= weekStart && dueDate <= weekEnd;
  }).length;

  const productivity = total > 0 ? Math.round((completed / total) * 100) : 0;

  return {
    total,
    completed,
    pending,
    overdue,
    today: todayTasks,
    thisWeek: thisWeekTasks,
    productivity,
  };
}
