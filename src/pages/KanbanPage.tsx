import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus,
  CheckSquare,
  Clock,
  Eye,
  CheckCircle,
  MoreHorizontal,
  Calendar
} from 'lucide-react';
import { useStore } from '../store';
import { useData } from '../hooks/useData';
import { Task, TaskStatus, PRIORITY_CONFIG } from '../types';
import TaskModal from '../components/TaskModal';
import { format, parseISO } from 'date-fns';

interface KanbanColumn {
  id: TaskStatus;
  title: string;
  icon: typeof CheckSquare;
  color: string;
}

const columns: KanbanColumn[] = [
  { id: 'todo', title: 'To Do', icon: CheckSquare, color: 'bg-gray-500' },
  { id: 'in_progress', title: 'In Progress', icon: Clock, color: 'bg-blue-500' },
  { id: 'review', title: 'Review', icon: Eye, color: 'bg-amber-500' },
  { id: 'completed', title: 'Completed', icon: CheckCircle, color: 'bg-green-500' },
];

export default function KanbanPage() {
  const { tasks, categories } = useStore();
  const { editTask } = useData();

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  const tasksByStatus = useMemo(() => {
    const grouped: Record<TaskStatus, Task[]> = {
      todo: [],
      in_progress: [],
      review: [],
      completed: [],
    };

    tasks.forEach((task) => {
      grouped[task.status].push(task);
    });

    Object.keys(grouped).forEach((status) => {
      grouped[status as TaskStatus].sort((a, b) => {
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      });
    });

    return grouped;
  }, [tasks]);

  const getCategoryColor = (task: Task): string => {
    const category = categories.find((c) => c.id === task.category_id);
    return category?.color || '#6b7280';
  };

  const openEditModal = (task: Task) => {
    setSelectedTask(task);
    setIsTaskModalOpen(true);
  };

  const moveTask = async (taskId: string, newStatus: TaskStatus) => {
    try {
      await editTask(taskId, {
        status: newStatus,
        completed_at: newStatus === 'completed' ? new Date().toISOString() : undefined,
      });
    } catch (error) {
      console.error('Failed to move task:', error);
    }
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Kanban Board
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Click on a task to move it to a different column
          </p>
        </div>
        <button
          onClick={() => setIsTaskModalOpen(true)}
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Task</span>
        </button>
      </div>

      {/* Kanban Board */}
      <div className="flex flex-col lg:flex-row gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <div
            key={column.id}
            className="kanban-column flex-1 min-w-[280px] lg:min-w-[300px]"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${column.color}`}>
                  <column.icon className="w-4 h-4 text-white" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  {column.title}
                </h3>
                <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded-full text-xs text-gray-600 dark:text-gray-400">
                  {tasksByStatus[column.id].length}
                </span>
              </div>
              <button
                onClick={() => {
                  setSelectedTask(null);
                  setIsTaskModalOpen(true);
                }}
                className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <Plus className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Column Content */}
            <div className="space-y-3 min-h-[200px]">
              {tasksByStatus[column.id].map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="task-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 line-clamp-2">
                        {task.title}
                      </h4>
                      {task.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => openEditModal(task)}
                      className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                    >
                      <MoreHorizontal className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_CONFIG[task.priority].bgColor} ${PRIORITY_CONFIG[task.priority].color}`}
                    >
                      {PRIORITY_CONFIG[task.priority].label}
                    </span>

                    {task.category_id && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 flex items-center gap-1">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getCategoryColor(task) }}
                        />
                        {categories.find((c) => c.id === task.category_id)?.name}
                      </span>
                    )}

                    {task.due_date && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {format(parseISO(task.due_date), 'MMM d')}
                      </span>
                    )}
                  </div>

                  {/* Quick Move Buttons */}
                  <div className="flex gap-1 mt-3 pt-2 border-t border-gray-100 dark:border-gray-700">
                    <span className="text-xs text-gray-400">Move to:</span>
                    {columns
                      .filter((c) => c.id !== task.status)
                      .slice(0, 2)
                      .map((c) => (
                        <button
                          key={c.id}
                          onClick={() => moveTask(task.id, c.id)}
                          className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 transition-colors"
                        >
                          {c.title}
                        </button>
                      ))}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Empty State */}
            {tasksByStatus[column.id].length === 0 && (
              <div className="text-center py-8 text-gray-400 dark:text-gray-600">
                <p className="text-sm">No tasks</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
      />
    </div>
  );
}
