import { useCallback } from 'react';
import { useStore, calculateStats } from '../store';
import { Task, Category, Notification } from '../types';

export function useData() {
  const tasks = useStore((state) => state.tasks);
  const categories = useStore((state) => state.categories);
  const notifications = useStore((state) => state.notifications);
  const addTask = useStore((state) => state.addTask);
  const updateTask = useStore((state) => state.updateTask);
  const deleteTask = useStore((state) => state.deleteTask);
  const addCategory = useStore((state) => state.addCategory);
  const updateCategory = useStore((state) => state.updateCategory);
  const deleteCategory = useStore((state) => state.deleteCategory);
  const addNotification = useStore((state) => state.addNotification);
  const markNotificationRead = useStore((state) => state.markNotificationRead);
  const clearNotifications = useStore((state) => state.clearNotifications);
  const setStats = useStore((state) => state.setStats);

  const createTask = useCallback((task: Omit<Task, 'id' | 'created_at' | 'updated_at'>) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    addTask(newTask);
    setStats(calculateStats([...tasks, newTask]));
    return newTask;
  }, [addTask, tasks, setStats]);

  const editTask = useCallback((id: string, updates: Partial<Task>) => {
    updateTask(id, { ...updates, updated_at: new Date().toISOString() });
    const updatedTasks = tasks.map(t => t.id === id ? { ...t, ...updates } : t);
    setStats(calculateStats(updatedTasks));
  }, [updateTask, tasks, setStats]);

  const removeTask = useCallback((id: string) => {
    deleteTask(id);
    setStats(calculateStats(tasks.filter(t => t.id !== id)));
  }, [deleteTask, tasks, setStats]);

  const toggleComplete = useCallback((id: string, completed: boolean) => {
    const updates: Partial<Task> = {
      status: completed ? 'completed' : 'todo',
      completed_at: completed ? new Date().toISOString() : undefined
    };
    editTask(id, updates);
  }, [editTask]);

  const createCategory = useCallback((category: Omit<Category, 'id' | 'created_at'>) => {
    const newCategory: Category = {
      ...category,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    addCategory(newCategory);
    return newCategory;
  }, [addCategory]);

  const editCategory = useCallback((id: string, updates: Partial<Category>) => {
    updateCategory(id, updates);
  }, [updateCategory]);

  const removeCategory = useCallback((id: string) => {
    deleteCategory(id);
  }, [deleteCategory]);

  const createNotification = useCallback((notification: Omit<Notification, 'id' | 'created_at'>) => {
    const newNotification: Notification = {
      ...notification,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    addNotification(newNotification);
    return newNotification;
  }, [addNotification]);

  const markAsRead = useCallback((id: string) => {
    markNotificationRead(id);
  }, [markNotificationRead]);

  const clearAllNotifications = useCallback(() => {
    clearNotifications();
  }, [clearNotifications]);

  const recalculateStats = useCallback(() => {
    setStats(calculateStats(tasks));
  }, [tasks, setStats]);

  return {
    tasks,
    categories,
    notifications,
    createTask,
    editTask,
    removeTask,
    toggleComplete,
    createCategory,
    editCategory,
    removeCategory,
    createNotification,
    markAsRead,
    clearAllNotifications,
    recalculateStats
  };
}
