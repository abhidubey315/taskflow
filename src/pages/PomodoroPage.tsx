import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  CheckCircle,
  Coffee,
  Brain,
  Volume2,
  VolumeX
} from 'lucide-react';
import { useStore } from '../store';
import toast from 'react-hot-toast';

type TimerMode = 'work' | 'short_break' | 'long_break';

interface TimerSettings {
  workDuration: number;
  shortBreakDuration: number;
  longBreakDuration: number;
  sessionsUntilLongBreak: number;
  soundEnabled: boolean;
}

const DEFAULT_SETTINGS: TimerSettings = {
  workDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  sessionsUntilLongBreak: 4,
  soundEnabled: true,
};

const MODE_CONFIG = {
  work: {
    label: 'Focus',
    icon: Brain,
    color: 'from-red-500 to-orange-500',
    bgColor: 'bg-red-100 dark:bg-red-900/30',
  },
  short_break: {
    label: 'Short Break',
    icon: Coffee,
    color: 'from-green-500 to-emerald-500',
    bgColor: 'bg-green-100 dark:bg-green-900/30',
  },
  long_break: {
    label: 'Long Break',
    icon: Coffee,
    color: 'from-blue-500 to-cyan-500',
    bgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
};

export default function PomodoroPage() {
  const tasks = useStore((state) => state.tasks);

  const [settings, setSettings] = useState<TimerSettings>(() => {
    const saved = localStorage.getItem('pomodoro-settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  });

  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);
  const [totalSessions, setTotalSessions] = useState(0);
  const [selectedTask, setSelectedTask] = useState<string>('');
  const [showSettings, setShowSettings] = useState(false);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    localStorage.setItem('pomodoro-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const getDuration = useCallback(
    (m: TimerMode) => {
      switch (m) {
        case 'work':
          return settings.workDuration;
        case 'short_break':
          return settings.shortBreakDuration;
        case 'long_break':
          return settings.longBreakDuration;
      }
    },
    [settings]
  );

  const playSound = useCallback(() => {
    if (settings.soundEnabled) {
      try {
        const audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
      } catch (e) {
        console.log('Audio not available');
      }
    }
  }, [settings.soundEnabled]);

  const startTimer = useCallback(() => {
    setIsRunning(true);
    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          setIsRunning(false);

          playSound();

          if (mode === 'work') {
            const newSessions = sessions + 1;
            setSessions(newSessions);
            setTotalSessions((prevVal) => prevVal + 1);

            if (newSessions % settings.sessionsUntilLongBreak === 0) {
              setMode('long_break');
              setTimeLeft(settings.longBreakDuration * 60);
            } else {
              setMode('short_break');
              setTimeLeft(settings.shortBreakDuration * 60);
            }

            toast.success('Great work! Time for a break!');
          } else {
            setMode('work');
            setTimeLeft(settings.workDuration * 60);
            toast.success('Break over! Ready to focus?');
          }

          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [mode, sessions, settings, playSound]);

  const pauseTimer = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  }, []);

  const resetTimer = useCallback(() => {
    pauseTimer();
    setTimeLeft(getDuration(mode) * 60);
  }, [mode, getDuration, pauseTimer]);

  const changeMode = useCallback(
    (newMode: TimerMode) => {
      pauseTimer();
      setMode(newMode);
      setTimeLeft(getDuration(newMode) * 60);
    },
    [pauseTimer, getDuration]
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((getDuration(mode) * 60 - timeLeft) / (getDuration(mode) * 60)) * 100;
  const modeConfig = MODE_CONFIG[mode];

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
            Pomodoro Timer
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Stay focused and boost your productivity
          </p>
        </div>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="btn-secondary flex items-center gap-2"
        >
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>

      {/* Settings Panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="card p-6">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Timer Settings
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="label">Focus Duration (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.workDuration}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 25;
                      setSettings((prev) => ({ ...prev, workDuration: value }));
                      if (mode === 'work' && !isRunning) {
                        setTimeLeft(value * 60);
                      }
                    }}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Short Break (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={settings.shortBreakDuration}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 5;
                      setSettings((prev) => ({ ...prev, shortBreakDuration: value }));
                      if (mode === 'short_break' && !isRunning) {
                        setTimeLeft(value * 60);
                      }
                    }}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Long Break (min)</label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={settings.longBreakDuration}
                    onChange={(e) => {
                      const value = parseInt(e.target.value) || 15;
                      setSettings((prev) => ({ ...prev, longBreakDuration: value }));
                      if (mode === 'long_break' && !isRunning) {
                        setTimeLeft(value * 60);
                      }
                    }}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label">Sessions Until Long Break</label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={settings.sessionsUntilLongBreak}
                    onChange={(e) =>
                      setSettings((prev) => ({
                        ...prev,
                        sessionsUntilLongBreak: parseInt(e.target.value) || 4,
                      }))
                    }
                    className="input-field"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Sound notifications
                </span>
                <button
                  onClick={() =>
                    setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
                  }
                  className={`p-2 rounded-lg transition-colors ${
                    settings.soundEnabled
                      ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
                  }`}
                >
                  {settings.soundEnabled ? (
                    <Volume2 className="w-5 h-5" />
                  ) : (
                    <VolumeX className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Timer */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="card p-8"
          >
            {/* Mode Selector */}
            <div className="flex justify-center gap-2 mb-8">
              {(['work', 'short_break', 'long_break'] as TimerMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => changeMode(m)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                    mode === m
                      ? 'bg-gradient-to-r ' + MODE_CONFIG[m].color + ' text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {MODE_CONFIG[m].label}
                </button>
              ))}
            </div>

            {/* Timer Display */}
            <div className="flex flex-col items-center">
              <div className="relative w-64 h-64 sm:w-80 sm:h-80">
                {/* Background Circle */}
                <svg className="w-full h-full -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    strokeWidth="8"
                    stroke="currentColor"
                    fill="transparent"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    strokeWidth="8"
                    stroke="url(#gradient)"
                    fill="transparent"
                    strokeDasharray={`${progress * 5.65} 565`}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                  <defs>
                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop
                        offset="0%"
                        style={{ stopColor: mode === 'work' ? '#ef4444' : mode === 'short_break' ? '#22c55e' : '#3b82f6' }}
                      />
                      <stop
                        offset="100%"
                        style={{ stopColor: mode === 'work' ? '#f97316' : mode === 'short_break' ? '#10b981' : '#06b6d4' }}
                      />
                    </linearGradient>
                  </defs>
                </svg>

                {/* Time Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <modeConfig.icon
                    className={`w-8 h-8 mb-2 ${
                      mode === 'work'
                        ? 'text-red-500'
                        : mode === 'short_break'
                        ? 'text-green-500'
                        : 'text-blue-500'
                    }`}
                  />
                  <span className="text-5xl sm:text-6xl font-bold text-gray-900 dark:text-gray-100 font-mono">
                    {formatTime(timeLeft)}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                    {modeConfig.label}
                  </span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-4 mt-8">
                <button
                  onClick={resetTimer}
                  className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <RotateCcw className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                </button>

                <button
                  onClick={isRunning ? pauseTimer : startTimer}
                  className={`p-6 rounded-full bg-gradient-to-r ${modeConfig.color} text-white hover:opacity-90 transition-opacity shadow-lg`}
                >
                  {isRunning ? (
                    <Pause className="w-8 h-8" />
                  ) : (
                    <Play className="w-8 h-8 ml-1" />
                  )}
                </button>

                <button
                  onClick={() => {
                    setSessions(0);
                    setMode('work');
                    resetTimer();
                  }}
                  className="p-3 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <CheckCircle className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
            </div>

            {/* Session Progress */}
            <div className="flex justify-center gap-2 mt-6">
              {Array.from({ length: settings.sessionsUntilLongBreak }, (_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    i < sessions % settings.sessionsUntilLongBreak
                      ? 'bg-primary-500'
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                />
              ))}
            </div>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-2">
              Session {sessions % settings.sessionsUntilLongBreak + 1} of{' '}
              {settings.sessionsUntilLongBreak}
            </p>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6"
          >
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Today's Stats
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Sessions</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {totalSessions}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Focus Time</span>
                <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {Math.floor((totalSessions * settings.workDuration) / 60)}h{' '}
                  {(totalSessions * settings.workDuration) % 60}m
                </span>
              </div>
            </div>
          </motion.div>

          {/* Task Selection */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card p-6"
          >
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Working On
            </h3>
            <select
              value={selectedTask}
              onChange={(e) => setSelectedTask(e.target.value)}
              className="input-field"
            >
              <option value="">No task selected</option>
              {tasks
                .filter((t) => t.status !== 'completed')
                .map((task) => (
                  <option key={task.id} value={task.id}>
                    {task.title}
                  </option>
                ))}
            </select>
          </motion.div>

          {/* Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card p-6"
          >
            <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
              Tips
            </h3>
            <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <span>Work in focused 25-minute intervals</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <span>Take short breaks to recharge</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-primary-500 mt-0.5 flex-shrink-0" />
                <span>After 4 sessions, take a longer break</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
