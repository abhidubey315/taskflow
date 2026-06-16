import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Download,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  Clock,
  Target,
  FileText,
  BarChart3,
  PieChart as PieChartIcon
} from 'lucide-react';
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
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  subDays,
  eachDayOfInterval,
  isWithinInterval,
  getDay,
  parseISO,
  isValid,
  subMonths,
  subWeeks
} from 'date-fns';
import { useStore } from '../store';
import toast from 'react-hot-toast';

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

export default function ReportsPage() {
  const { tasks, categories, stats } = useStore();

  const weeklyData = useMemo(() => {
    const today = new Date();
    const start = subDays(today, 6);
    const days = eachDayOfInterval({ start, end: today });

    const labels = days.map((d) => format(d, 'EEE'));
    const completedData = days.map((day) => {
      return tasks.filter((t) => {
        if (t.status !== 'completed' || !t.completed_at) return false;
        const completedDate = parseISO(t.completed_at);
        const dayStart = new Date(day);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(day);
        dayEnd.setHours(23, 59, 59, 999);
        return isValid(completedDate) && isWithinInterval(completedDate, { start: dayStart, end: dayEnd });
      }).length;
    });
    const createdData = days.map((day) => {
      return tasks.filter((t) => {
        const createdDate = parseISO(t.created_at);
        const dayStart = new Date(day);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(day);
        dayEnd.setHours(23, 59, 59, 999);
        return isValid(createdDate) && isWithinInterval(createdDate, { start: dayStart, end: dayEnd });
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
        },
        {
          label: 'Created',
          data: createdData,
          backgroundColor: 'rgba(59, 130, 246, 0.6)',
          borderRadius: 8,
        },
      ],
    };
  }, [tasks]);

  const monthlyData = useMemo(() => {
    const today = new Date();
    const months = eachDayOfInterval({
      start: subMonths(today, 11),
      end: today
    }).filter(d => d.getDate() === 1);

    const labels = months.map((m) => format(m, 'MMM'));
    const completedData = months.map((month) => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      return tasks.filter((t) => {
        if (t.status !== 'completed' || !t.completed_at) return false;
        const completedDate = parseISO(t.completed_at);
        return isValid(completedDate) && isWithinInterval(completedDate, { start: monthStart, end: monthEnd });
      }).length;
    });

    return {
      labels,
      datasets: [
        {
          label: 'Tasks Completed',
          data: completedData,
          borderColor: 'rgba(34, 197, 94, 1)',
          backgroundColor: 'rgba(34, 197, 94, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 4,
        },
      ],
    };
  }, [tasks]);

  const categoryDistribution = useMemo(() => {
    const distribution: Record<string, { total: number; completed: number }> = {};

    tasks.forEach((task) => {
      const catId = task.category_id || 'uncategorized';
      if (!distribution[catId]) {
        distribution[catId] = { total: 0, completed: 0 };
      }
      distribution[catId].total++;
      if (task.status === 'completed') {
        distribution[catId].completed++;
      }
    });

    const labels: string[] = [];
    const data: number[] = [];
    const colors: string[] = [];
    const completion: number[] = [];

    Object.entries(distribution).forEach(([catId, catStats]) => {
      const category = categories.find((c) => c.id === catId);
      labels.push(category?.name || 'Other');
      data.push(catStats.total);
      colors.push(category?.color || '#6b7280');
      completion.push(Math.round((catStats.completed / catStats.total) * 100));
    });

    return {
      labels,
      datasets: [
        {
          data,
          backgroundColor: colors,
          borderWidth: 0,
        },
      ],
      completion,
    };
  }, [tasks, categories]);

  const dailyProductivity = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const tasksByDay = [0, 0, 0, 0, 0, 0, 0];

    tasks
      .filter((t) => t.status === 'completed' && t.completed_at)
      .forEach((task) => {
        const completedDate = parseISO(task.completed_at!);
        if (isValid(completedDate)) {
          const dayIndex = getDay(completedDate);
          tasksByDay[dayIndex]++;
        }
      });

    return {
      labels: days,
      datasets: [
        {
          label: 'Tasks Completed',
          data: tasksByDay,
          backgroundColor: 'rgba(34, 197, 94, 0.6)',
          borderRadius: 8,
        },
      ],
    };
  }, [tasks]);

  const productivityMetrics = useMemo(() => {
    const today = new Date();
    const thisWeekStart = startOfWeek(today, { weekStartsOn: 1 });
    const lastWeekStart = subWeeks(thisWeekStart, 1);
    const lastWeekEnd = endOfWeek(lastWeekStart, { weekStartsOn: 1 });

    const thisWeekCompleted = tasks.filter((t) => {
      if (t.status !== 'completed' || !t.completed_at) return false;
      const completedDate = parseISO(t.completed_at);
      return isValid(completedDate) && completedDate >= thisWeekStart;
    }).length;

    const lastWeekCompleted = tasks.filter((t) => {
      if (t.status !== 'completed' || !t.completed_at) return false;
      const completedDate = parseISO(t.completed_at);
      return isValid(completedDate) && isWithinInterval(completedDate, { start: lastWeekStart, end: lastWeekEnd });
    }).length;

    const avgTasksPerDay = thisWeekCompleted / 7;
    const improvement = lastWeekCompleted > 0 ? ((thisWeekCompleted - lastWeekCompleted) / lastWeekCompleted) * 100 : 0;

    return {
      thisWeekCompleted,
      lastWeekCompleted,
      avgTasksPerDay: Math.round(avgTasksPerDay * 10) / 10,
      improvement: Math.round(improvement),
    };
  }, [tasks]);

  const exportToCSV = (type: 'tasks' | 'report') => {
    let csv: string;

    if (type === 'tasks') {
      const headers = ['Title', 'Status', 'Priority', 'Category', 'Due Date', 'Created At'];
      const rows = tasks.map((t) => [
        `"${t.title}"`,
        t.status,
        t.priority,
        categories.find((c) => c.id === t.category_id)?.name || '',
        t.due_date || '',
        format(parseISO(t.created_at), 'yyyy-MM-dd'),
      ]);
      csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    } else {
      const headers = ['Category', 'Total Tasks', 'Completed', 'Completion %'];
      const rows = categoryDistribution.labels.map((label, i) => [
        `"${label}"`,
        categoryDistribution.datasets[0].data[i],
        Math.round((categoryDistribution.datasets[0].data[i] * categoryDistribution.completion[i]) / 100),
        `${categoryDistribution.completion[i]}%`,
      ]);
      csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    }

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow_${type}_export_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Export completed!');
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Reports & Analytics
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Track your productivity and task completion
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportToCSV('tasks')}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-5 h-5" />
            <span>Export Tasks</span>
          </button>
          <button
            onClick={() => exportToCSV('report')}
            className="btn-primary flex items-center gap-2"
          >
            <FileText className="w-5 h-5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">This Week</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {productivityMetrics.thisWeekCompleted}
          </div>
          <div className="flex items-center gap-1 mt-1">
            {productivityMetrics.improvement >= 0 ? (
              <TrendingUp className="w-4 h-4 text-green-500" />
            ) : (
              <TrendingDown className="w-4 h-4 text-red-500" />
            )}
            <span
              className={`text-sm ${
                productivityMetrics.improvement >= 0 ? 'text-green-500' : 'text-red-500'
              }`}
            >
              {Math.abs(productivityMetrics.improvement)}% vs last week
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card p-5"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Target className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Avg per Day</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {productivityMetrics.avgTasksPerDay}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">tasks completed</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card p-5"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-amber-100 dark:bg-amber-900/30 rounded-lg">
              <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Pending</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {stats.pending}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">tasks remaining</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card p-5"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <span className="text-sm text-gray-500 dark:text-gray-400">Productivity</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {stats.productivity}%
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">completion rate</p>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-gray-400" />
              Last 7 Days
            </h3>
          </div>
          <div className="h-64">
            <Bar
              data={weeklyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: { usePointStyle: true },
                  },
                },
                scales: {
                  x: { grid: { display: false } },
                  y: { beginAtZero: true, grid: { color: 'rgba(156, 163, 175, 0.1)' } },
                },
              }}
            />
          </div>
        </motion.div>

        {/* Category Distribution */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <PieChartIcon className="w-5 h-5 text-gray-400" />
              By Category
            </h3>
          </div>
          <div className="flex items-center gap-6">
            <div className="w-40 h-40">
              <Doughnut
                data={categoryDistribution}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: { legend: { display: false } },
                  cutout: '60%',
                }}
              />
            </div>
            <div className="flex-1 space-y-2 max-h-40 overflow-y-auto">
              {categoryDistribution.labels.map((label, i) => (
                <div key={label} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: categoryDistribution.datasets[0].backgroundColor[i] as string }}
                    />
                    <span className="text-sm text-gray-600 dark:text-gray-400">{label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                      {categoryDistribution.datasets[0].data[i]}
                    </span>
                    <span className="text-xs text-gray-400">{categoryDistribution.completion[i]}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Monthly Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-gray-400" />
            12-Month Trend
          </h3>
        </div>
        <div className="h-64">
          <Line
            data={monthlyData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true, grid: { color: 'rgba(156, 163, 175, 0.1)' } },
              },
            }}
          />
        </div>
      </motion.div>

      {/* Daily Productivity Pattern */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card p-6"
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-gray-400" />
            Most Productive Days
          </h3>
        </div>
        <div className="h-48">
          <Bar
            data={dailyProductivity}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false } },
              scales: {
                x: { grid: { display: false } },
                y: { beginAtZero: true, grid: { color: 'rgba(156, 163, 175, 0.1)' } },
              },
            }}
          />
        </div>
      </motion.div>
    </div>
  );
}
