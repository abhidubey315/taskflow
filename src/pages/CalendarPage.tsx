import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock
} from 'lucide-react';
import { useStore } from '../store';
import { Task } from '../types';
import TaskModal from '../components/TaskModal';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  isToday,
  parseISO,
  isValid,
  addMonths,
  subMonths,
  addDays,
  subDays
} from 'date-fns';

type ViewMode = 'month' | 'week' | 'day';

export default function CalendarPage() {
  const { tasks, categories } = useStore();

  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);

  const monthStart = useMemo(() => startOfMonth(currentDate), [currentDate]);
  const monthEnd = useMemo(() => endOfMonth(currentDate), [currentDate]);
  const calendarStart = useMemo(() => startOfWeek(monthStart, { weekStartsOn: 1 }), [monthStart]);
  const calendarEnd = useMemo(() => endOfWeek(monthEnd, { weekStartsOn: 1 }), [monthEnd]);
  const calendarDays = useMemo(
    () => eachDayOfInterval({ start: calendarStart, end: calendarEnd }),
    [calendarStart, calendarEnd]
  );

  const weekStart = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const weekEnd = useMemo(() => endOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);
  const weekDays = useMemo(
    () => eachDayOfInterval({ start: weekStart, end: weekEnd }),
    [weekStart, weekEnd]
  );

  const getTasksForDate = (date: Date): Task[] => {
    return tasks.filter((task) => {
      if (!task.due_date || task.status === 'completed') return false;
      const dueDate = parseISO(task.due_date);
      return isValid(dueDate) && isSameDay(dueDate, date);
    });
  };

  const selectedDateTasks = useMemo(
    () => getTasksForDate(selectedDate),
    [selectedDate, tasks]
  );

  const handlePrevMonth = () => {
    setCurrentDate(viewMode === 'month' ? subMonths(currentDate, 1) : subDays(currentDate, 7));
  };

  const handleNextMonth = () => {
    setCurrentDate(viewMode === 'month' ? addMonths(currentDate, 1) : addDays(currentDate, 7));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const getCategoryColor = (taskId: string): string => {
    const task = tasks.find(t => t.id === taskId);
    const category = categories.find(c => c.id === task?.category_id);
    return category?.color || '#22c55e';
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Calendar
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Plan and schedule your tasks
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-xl">
            <button
              onClick={() => setViewMode('day')}
              className={`px-3 py-2 rounded-l-xl transition-colors text-sm font-medium ${
                viewMode === 'day'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Day
            </button>
            <button
              onClick={() => setViewMode('week')}
              className={`px-3 py-2 transition-colors text-sm font-medium ${
                viewMode === 'week'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Week
            </button>
            <button
              onClick={() => setViewMode('month')}
              className={`px-3 py-2 rounded-r-xl transition-colors text-sm font-medium ${
                viewMode === 'month'
                  ? 'bg-primary-500 text-white'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              Month
            </button>
          </div>
          <button
            onClick={handleToday}
            className="btn-secondary text-sm"
          >
            Today
          </button>
        </div>
      </div>

      {/* Navigation */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={handlePrevMonth}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            {format(currentDate, viewMode === 'month' ? 'MMMM yyyy' : "'Week of' MMM d, yyyy")}
          </h2>
          <button
            onClick={handleNextMonth}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Month View */}
      {viewMode === 'month' && (
        <div className="card overflow-hidden">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
              <div
                key={day}
                className="p-3 text-center text-sm font-medium text-gray-500 dark:text-gray-400"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7">
            {calendarDays.map((day, index) => {
              const dayTasks = getTasksForDate(day);
              const isCurrentMonth = isSameMonth(day, currentDate);
              const isCurrentDay = isToday(day);
              const isSelected = isSameDay(day, selectedDate);

              return (
                <button
                  key={index}
                  onClick={() => setSelectedDate(day)}
                  className={`min-h-[100px] p-2 border-b border-r border-gray-100 dark:border-gray-800 text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 ${
                    !isCurrentMonth ? 'bg-gray-50 dark:bg-gray-900/50' : ''
                  } ${isSelected ? 'bg-primary-50 dark:bg-primary-900/20' : ''}`}
                >
                  <div
                    className={`inline-flex w-7 h-7 items-center justify-center rounded-full text-sm font-medium ${
                      isCurrentDay
                        ? 'bg-primary-500 text-white'
                        : isCurrentMonth
                        ? 'text-gray-900 dark:text-gray-100'
                        : 'text-gray-400 dark:text-gray-600'
                    }`}
                  >
                    {format(day, 'd')}
                  </div>
                  <div className="mt-1 space-y-1">
                    {dayTasks.slice(0, 3).map((task) => (
                      <div
                        key={task.id}
                        className="text-xs truncate px-1.5 py-0.5 rounded text-white"
                        style={{ backgroundColor: getCategoryColor(task.id) }}
                      >
                        {task.title}
                      </div>
                    ))}
                    {dayTasks.length > 3 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 px-1.5">
                        +{dayTasks.length - 3} more
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Week View */}
      {viewMode === 'week' && (
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map((day) => {
            const dayTasks = getTasksForDate(day);
            const isCurrentDay = isToday(day);
            const isSelected = isSameDay(day, selectedDate);

            return (
              <motion.div
                key={day.toISOString()}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`card p-3 ${isSelected ? 'ring-2 ring-primary-500' : ''}`}
              >
                <button
                  onClick={() => setSelectedDate(day)}
                  className="w-full text-center mb-3"
                >
                  <div className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                    {format(day, 'EEE')}
                  </div>
                  <div
                    className={`inline-flex w-10 h-10 items-center justify-center rounded-full text-lg font-semibold mt-1 ${
                      isCurrentDay
                        ? 'bg-primary-500 text-white'
                        : 'text-gray-900 dark:text-gray-100'
                    }`}
                  >
                    {format(day, 'd')}
                  </div>
                </button>
                <div className="space-y-2 min-h-[200px]">
                  {dayTasks.map((task) => (
                    <button
                      key={task.id}
                      className="w-full text-left p-2 rounded-lg bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="text-xs font-medium text-gray-900 dark:text-gray-100 truncate">
                        {task.title}
                      </div>
                      {task.due_time && (
                        <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                          {task.due_time}
                        </div>
                      )}
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setSelectedDate(day);
                      setIsTaskModalOpen(true);
                    }}
                    className="w-full p-2 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:border-gray-400 dark:hover:border-gray-500 transition-colors flex items-center justify-center"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Day View */}
      {viewMode === 'day' && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <div className="text-sm text-gray-500 dark:text-gray-400 uppercase">
                {format(selectedDate, 'EEEE')}
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {format(selectedDate, 'MMMM d, yyyy')}
              </div>
            </div>
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Task
            </button>
          </div>

          {/* Timeline */}
          <div className="space-y-2">
            {Array.from({ length: 24 }, (_, i) => {
              const hour = i;
              const hourTasks = selectedDateTasks.filter((task) => {
                if (!task.due_time) return false;
                const [taskHour] = task.due_time.split(':');
                return parseInt(taskHour) === hour;
              });

              return (
                <div
                  key={hour}
                  className="flex items-start gap-4 min-h-[60px]"
                >
                  <div className="w-16 text-right text-sm text-gray-500 dark:text-gray-400 pt-1">
                    {format(new Date().setHours(hour, 0), 'ha')}
                  </div>
                  <div className="flex-1 border-l-2 border-gray-200 dark:border-gray-700 pl-4 py-1">
                    {hourTasks.length > 0 ? (
                      <div className="space-y-1">
                        {hourTasks.map((task) => (
                          <div
                            key={task.id}
                            className="p-2 rounded-lg"
                            style={{ backgroundColor: `${getCategoryColor(task.id)}20` }}
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: getCategoryColor(task.id) }}
                              />
                              <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {task.title}
                              </span>
                              {task.due_time && (
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {task.due_time}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Selected Date Tasks Panel */}
      {viewMode === 'month' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-gray-400" />
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                {format(selectedDate, 'EEEE, MMMM d')}
              </h3>
            </div>
            <button
              onClick={() => setIsTaskModalOpen(true)}
              className="btn-secondary text-sm"
            >
              <Plus className="w-4 h-4 mr-1" />
              Add
            </button>
          </div>

          {selectedDateTasks.length > 0 ? (
            <div className="space-y-3">
              {selectedDateTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl"
                >
                  <div
                    className="w-1 h-12 rounded-full"
                    style={{ backgroundColor: getCategoryColor(task.id) }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-gray-100 truncate">
                      {task.title}
                    </p>
                    {task.due_time && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {task.due_time}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p>No tasks scheduled for this day</p>
            </div>
          )}
        </motion.div>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
      />
    </div>
  );
}
