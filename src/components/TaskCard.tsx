import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { format, parseISO, isValid, isPast, isToday } from 'date-fns';
import { Calendar, Clock, Tag, AlertTriangle, CheckCircle, MoreHorizontal, Repeat } from 'lucide-react';
import { Task, PRIORITY_CONFIG, STATUS_CONFIG } from '../types';
import { useData } from '../hooks/useData';
import { useStore } from '../store';

interface TaskCardProps {
  task: Task;
  compact?: boolean;
  showOverdue?: boolean;
  onEdit?: () => void;
  showActions?: boolean;
}

export default function TaskCard({ task, compact, showOverdue, onEdit, showActions = true }: TaskCardProps) {
  const { categories } = useStore();
  const { toggleComplete } = useData();

  const category = useMemo(() => {
    return categories.find(c => c.id === task.category_id);
  }, [categories, task.category_id]);

  const isOverdue = useMemo(() => {
    if (!task.due_date || task.status === 'completed') return false;
    const dueDate = parseISO(task.due_date);
    return isValid(dueDate) && isPast(dueDate) && !isToday(dueDate);
  }, [task.due_date, task.status]);

  const priorityConfig = PRIORITY_CONFIG[task.priority];

  const handleToggleComplete = async () => {
    try {
      await toggleComplete(task.id, task.status !== 'completed');
    } catch (error) {
      console.error('Failed to toggle task:', error);
    }
  };

  if (compact) {
    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`bg-gray-50 dark:bg-gray-800 rounded-xl p-3 ${showOverdue && isOverdue ? 'border-l-4 border-red-500' : ''
          }`}
      >
        <div className="flex items-start gap-3">
          <button
            onClick={handleToggleComplete}
            className={`mt-0.5 w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${task.status === 'completed'
              ? 'bg-primary-500 border-primary-500'
              : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
              }`}
          >
            {task.status === 'completed' && (
              <CheckCircle className="w-4 h-4 text-white" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium text-gray-900 dark:text-gray-100 truncate ${task.status === 'completed' ? 'line-through text-gray-400 dark:text-gray-500' : ''
              }`}>
              {task.title}
            </p>
            {task.due_date && (
              <div className={`flex items-center gap-1 mt-1 text-xs ${isOverdue ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'
                }`}>
                <Calendar className="w-3 h-3" />
                <span>{format(parseISO(task.due_date), 'MMM d')}</span>
                {task.due_time && (
                  <>
                    <Clock className="w-3 h-3 ml-1" />
                    <span>{task.due_time}</span>
                  </>
                )}
              </div>
            )}
          </div>
          <span className={`badge ${priorityConfig.bgColor} ${priorityConfig.color}`}>
            {priorityConfig.label}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="task-card"
    >
      <div className="flex items-start gap-4">
        <button
          onClick={handleToggleComplete}
          className={`mt-1 w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors ${task.status === 'completed'
            ? 'bg-primary-500 border-primary-500'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-500'
            }`}
        >
          {task.status === 'completed' && (
            <CheckCircle className="w-5 h-5 text-white" />
          )}
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className={`font-medium text-gray-900 dark:text-gray-100 ${task.status === 'completed' ? 'line-through text-gray-400 dark:text-gray-500' : ''
              }`}>
              {task.title}
            </h3>
            {showActions && (
              <button
                onClick={onEdit}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <MoreHorizontal className="w-5 h-5 text-gray-400" />
              </button>
            )}
          </div>

          {task.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
              {task.description}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-3">
            <span className={`badge ${priorityConfig.bgColor} ${priorityConfig.color}`}>
              {priorityConfig.label}
            </span>

            <span className={`badge ${STATUS_CONFIG[task.status].color}`}>
              {STATUS_CONFIG[task.status].label}
            </span>

            {category && (
              <span
                className="badge badge-gray flex items-center gap-1"
                style={{ borderLeft: `3px solid ${category.color}` }}
              >
                <Tag className="w-3 h-3" />
                {category.name}
              </span>
            )}

            {task.recurring_type !== 'none' && (
              <span className="badge badge-primary flex items-center gap-1">
                <Repeat className="w-3 h-3" />
                {task.recurring_type}
              </span>
            )}

            {task.due_date && (
              <span className={`badge flex items-center gap-1 ${isOverdue ? 'badge-danger' : 'badge-gray'
                }`}>
                {isOverdue ? (
                  <AlertTriangle className="w-3 h-3" />
                ) : (
                  <Calendar className="w-3 h-3" />
                )}
                {format(parseISO(task.due_date), 'MMM d, yyyy')}
                {task.due_time && (
                  <>
                    <Clock className="w-3 h-3 ml-1" />
                    {task.due_time}
                  </>
                )}
              </span>
            )}
          </div>

          {task.notes && (
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 italic">
              {task.notes}
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
