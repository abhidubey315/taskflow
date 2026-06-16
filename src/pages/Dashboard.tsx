import { useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Calendar,
  TrendingUp,
  ArrowRight,
  Plus,
  Target,
  Zap
} from 'lucide-react';
import { useStore } from '../store';
import { useData } from '../hooks/useData';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isToday, parseISO, isValid, subWeeks } from 'date-fns';
import TaskCard from '../components/TaskCard';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
  const tasks = useStore((state) => state.tasks);
  const categories = useStore((state) => state.categories);
  const stats = useStore((state) => state.stats);
  const { recalculateStats } = useData();

  useEffect(() => {
    recalculateStats();
  }, [recalculateStats]);

  const todaysTasks = useMemo(() => {
    return tasks.filter(t => {
      if (!t.due_date || t.status === 'completed') return false;
      const dueDate = parseISO(t.due_date);
      return isValid(dueDate) && isToday(dueDate);
    }).slice(0, 5);
  }, [tasks]);

  const overdueTasks = useMemo(() => {
    const today = new Date();
    return tasks.filter(t => {
      if (!t.due_date || t.status === 'completed') return false;
      const dueDate = parseISO(t.due_date);
      return isValid(dueDate) && dueDate < today;
    }).slice(0, 3);
  }, [tasks]);

  const weeklyChartData = useMemo(() => {
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

    const labels = days.map((d: Date) => format(d, 'EEE'));
    const completedData = days.map((day: Date) => {
      return tasks.filter(t => {
        if (t.status !== 'completed' || !t.completed_at) return false;
        const completedDate = parseISO(t.completed_at);
        return isValid(completedDate) && format(completedDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
      }).length;
    });
    const pendingData = days.map((day: Date) => {
      return tasks.filter(t => {
        if (!t.due_date || t.status === 'completed') return false;
        const dueDate = parseISO(t.due_date);
        return isValid(dueDate) && format(dueDate, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd');
      }).length;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Completed',
          data: completedData,
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderRadius: 8,
          barThickness: 20,
        },
        {
          label: 'Due',
          data: pendingData,
          backgroundColor: 'rgba(59, 130, 246, 0.5)',
          borderRadius: 8,
          barThickness: 20,
        }
      ]
    };
  }, [tasks]);

  const categoryChartData = useMemo(() => {
    const categoryMap = new Map<string, number>();
    tasks.forEach(task => {
      const catId = task.category_id || 'uncategorized';
      categoryMap.set(catId, (categoryMap.get(catId) || 0) + 1);
    });

    const labels: string[] = [];
    const data: number[] = [];
    const colors: string[] = [];

    categoryMap.forEach((count, catId) => {
      const category = categories.find(c => c.id === catId);
      labels.push(category?.name || 'Other');
      data.push(count);
      colors.push(category?.color || '#6b7280');
    });

    return {
      labels,
      datasets: [{
        data,
        backgroundColor: colors,
        borderWidth: 0,
      }]
    };
  }, [tasks, categories]);

  const productivityChartData = useMemo(() => {
    const today = new Date();
    const labels: string[] = [];
    const data: number[] = [];

    for (let i = 11; i >= 0; i--) {
      const weekDate = subWeeks(today, i);
      const weekStart = startOfWeek(weekDate, { weekStartsOn: 1 });
      labels.push(format(weekStart, 'MMM d'));

      const weekTasks = tasks.filter(t => {
        if (t.status !== 'completed' || !t.completed_at) return false;
        const completedDate = parseISO(t.completed_at);
        const taskWeekStart = startOfWeek(completedDate, { weekStartsOn: 1 });
        return taskWeekStart.getTime() === weekStart.getTime();
      }).length;

      data.push(weekTasks);
    }

    return {
      labels,
      datasets: [{
        label: 'Tasks Completed',
        data,
        borderColor: 'rgba(34, 197, 94, 1)',
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: 'rgba(34, 197, 94, 1)',
      }]
    };
  }, [tasks]);

  const statCards = [
    {
      title: 'Total Tasks',
      value: stats.total,
      icon: Target,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-100 dark:bg-blue-900/30',
    },
    {
      title: 'Completed',
      value: stats.completed,
      icon: CheckCircle2,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-100 dark:bg-green-900/30',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: Clock,
      color: 'from-amber-500 to-amber-600',
      bgColor: 'bg-amber-100 dark:bg-amber-900/30',
    },
    {
      title: 'Overdue',
      value: stats.overdue,
      icon: AlertTriangle,
      color: 'from-red-500 to-red-600',
      bgColor: 'bg-red-100 dark:bg-red-900/30',
    },
  ];

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Dashboard
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Welcome back! Here's your productivity overview.
          </p>
        </div>
        <Link
          to="/tasks"
          className="btn-primary inline-flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Task</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2.5 rounded-xl ${stat.bgColor}`}>
                <stat.icon className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              </div>
              <div className={`px-2 py-1 rounded-lg bg-gradient-to-r ${stat.color} text-white text-xs font-medium`}>
                {stats.total > 0 && Math.round((stat.value / stats.total) * 100)}%
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
              {stat.value}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {stat.title}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Productivity Score */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card p-6"
      >
        <div className="flex items-center gap-4">
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg className="w-full h-full -rotate-90">
              <circle
                cx="48"
                cy="48"
                r="40"
                strokeWidth="8"
                stroke="currentColor"
                fill="transparent"
                className="text-gray-200 dark:text-gray-700"
              />
              <circle
                cx="48"
                cy="48"
                r="40"
                strokeWidth="8"
                stroke="currentColor"
                fill="transparent"
                strokeDasharray={`${stats.productivity * 2.51} 251`}
                strokeLinecap="round"
                className="text-primary-500"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stats.productivity}%
              </span>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-primary-500" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Productivity Score
              </h3>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {stats.productivity >= 80
                ? 'Excellent! You\'re crushing it!'
                : stats.productivity >= 60
                ? 'Good progress! Keep up the momentum.'
                : stats.productivity >= 40
                ? 'Making progress. Focus on completing pending tasks.'
                : 'Let\'s focus on completing more tasks today.'}
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-primary-500">
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Weekly Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="lg:col-span-2 card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            This Week's Activity
          </h3>
          <div className="h-64">
            <Bar
              data={weeklyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      usePointStyle: true,
                      padding: 20,
                    }
                  }
                },
                scales: {
                  x: {
                    grid: { display: false },
                    ticks: { color: '#9ca3af' }
                  },
                  y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(156, 163, 175, 0.1)' },
                    ticks: { color: '#9ca3af' }
                  }
                }
              }}
            />
          </div>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            By Category
          </h3>
          <div className="h-48">
            <Doughnut
              data={categoryChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false }
                },
                cutout: '65%'
              }}
            />
          </div>
          <div className="mt-4 space-y-2 max-h-32 overflow-y-auto">
            {categoryChartData.labels.map((label, index) => (
              <div key={label} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: categoryChartData.datasets[0].backgroundColor[index] as string }}
                  />
                  <span className="text-gray-600 dark:text-gray-400">{label}</span>
                </div>
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {categoryChartData.datasets[0].data[index]}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Productivity Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card p-6"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
          12-Week Productivity Trend
        </h3>
        <div className="h-48">
          <Line
            data={productivityChartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false }
              },
              scales: {
                x: {
                  grid: { display: false },
                  ticks: { color: '#9ca3af' }
                },
                y: {
                  beginAtZero: true,
                  grid: { color: 'rgba(156, 163, 175, 0.1)' },
                  ticks: { color: '#9ca3af' }
                }
              }
            }}
          />
        </div>
      </motion.div>

      {/* Today's Tasks & Overdue */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Today's Tasks
            </h3>
            <Calendar className="w-5 h-5 text-gray-400" />
          </div>
          {todaysTasks.length > 0 ? (
            <div className="space-y-3">
              {todaysTasks.map(task => (
                <TaskCard key={task.id} task={task} compact />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No tasks due today</p>
            </div>
          )}
          {todaysTasks.length > 0 && (
            <Link
              to="/tasks?filter=today"
              className="flex items-center justify-center gap-2 mt-4 text-sm text-primary-600 dark:text-primary-400 hover:underline"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </motion.div>

        {/* Overdue Tasks */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Overdue Tasks
            </h3>
            <AlertTriangle className="w-5 h-5 text-red-400" />
          </div>
          {overdueTasks.length > 0 ? (
            <div className="space-y-3">
              {overdueTasks.map(task => (
                <TaskCard key={task.id} task={task} compact showOverdue />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto mb-3" />
              <p className="text-gray-500 dark:text-gray-400">No overdue tasks</p>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
