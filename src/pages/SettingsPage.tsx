import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Moon,
  Sun,
  Monitor,
  Globe,
  Bell,
  Lock,
  Download,
  Trash2,
  ChevronRight,
  Shield,
  Database
} from 'lucide-react';
import { useStore } from '../store';
import toast from 'react-hot-toast';

type Theme = 'light' | 'dark' | 'system';

interface Language {
  code: string;
  name: string;
  nativeName: string;
}

const LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
];

type SettingsItemBase = {
  label: string;
  description: string;
};

type SettingsItemCustom = SettingsItemBase & {
  custom: React.ReactNode;
};

type SettingsItemAction = SettingsItemBase & {
  action: () => void;
  icon?: typeof Download;
  danger?: boolean;
  subAction?: React.ReactNode;
};

type SettingsItemToggle = SettingsItemBase & {
  toggle: boolean;
  onToggle: () => void;
};

type SettingsItem = SettingsItemCustom | SettingsItemAction | SettingsItemToggle;

interface SettingsSection {
  title: string;
  icon: typeof Sun;
  items: SettingsItem[];
}

export default function SettingsPage() {
  const theme = useStore((state) => state.theme);
  const setTheme = useStore((state) => state.setTheme);
  const clearAllData = useStore((state) => state.clearAllData);

  const [language, setLanguage] = useState('en');
  const [notifications, setNotifications] = useState({
    push: true,
    reminders: true,
    overdue: true,
    summary: true,
  });
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleThemeChange = (newTheme: Theme) => {
    setTheme(newTheme);
    localStorage.setItem('taskflow-theme', newTheme);
    toast.success('Theme updated');
  };

  const handleExport = () => {
    const data = {
      tasks: useStore.getState().tasks,
      categories: useStore.getState().categories,
      exportDate: new Date().toISOString(),
      version: '1.0.0',
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Backup exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;

      try {
        const text = await file.text();
        const data = JSON.parse(text);

        if (data.tasks && Array.isArray(data.tasks)) {
          useStore.getState().setTasks(data.tasks);
        }
        if (data.categories && Array.isArray(data.categories)) {
          useStore.getState().setCategories(data.categories);
        }

        toast.success('Data imported successfully');
      } catch {
        toast.error('Failed to import data. Invalid file format.');
      }
    };
    input.click();
  };

  const handlePinSetup = () => {
    if (pin.length !== 4 || !/^\d+$/.test(pin)) {
      toast.error('PIN must be 4 digits');
      return;
    }
    if (pin !== confirmPin) {
      toast.error('PINs do not match');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      localStorage.setItem('taskflow-pin', pin);
      localStorage.setItem('taskflow-pin-enabled', 'true');
      setShowPinModal(false);
      setPin('');
      setConfirmPin('');
      setLoading(false);
      toast.success('PIN set successfully');
    }, 500);
  };

  const handleDisablePin = () => {
    localStorage.removeItem('taskflow-pin');
    localStorage.removeItem('taskflow-pin-enabled');
    toast.success('PIN lock disabled');
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
      clearAllData();
      toast.success('All data cleared');
    }
  };

  const settingsSections: SettingsSection[] = [
    {
      title: 'Appearance',
      icon: Sun,
      items: [
        {
          label: 'Theme',
          description: 'Choose your preferred theme',
          custom: (
            <div className="flex gap-2 mt-3">
              {(['light', 'dark', 'system'] as Theme[]).map((t) => (
                <button
                  key={t}
                  onClick={() => handleThemeChange(t)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                    theme === t
                      ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                      : 'border-transparent bg-gray-100 dark:bg-gray-800'
                  }`}
                >
                  {t === 'light' ? (
                    <Sun className="w-5 h-5 text-amber-500" />
                  ) : t === 'dark' ? (
                    <Moon className="w-5 h-5 text-indigo-500" />
                  ) : (
                    <Monitor className="w-5 h-5 text-gray-500" />
                  )}
                  <span className="text-xs font-medium capitalize">{t}</span>
                </button>
              ))}
            </div>
          ),
        },
      ],
    },
    {
      title: 'Language',
      icon: Globe,
      items: [
        {
          label: 'App Language',
          description: LANGUAGES.find((l) => l.code === language)?.name || 'English',
          action: () => {
            const select = document.createElement('select');
            select.innerHTML = LANGUAGES.map(
              (l) => `<option value="${l.code}">${l.nativeName}</option>`
            ).join('');
            select.value = language;
            select.onchange = (e) => {
              const value = (e.target as HTMLSelectElement).value;
              setLanguage(value);
              localStorage.setItem('taskflow-language', value);
              toast.success('Language updated');
            };
            select.style.opacity = '0';
            document.body.appendChild(select);
            select.showPicker();
            setTimeout(() => document.body.removeChild(select), 100);
          },
        },
      ],
    },
    {
      title: 'Notifications',
      icon: Bell,
      items: [
        {
          label: 'Push Notifications',
          description: 'Receive push notifications',
          toggle: notifications.push,
          onToggle: () => {
            setNotifications((prev) => ({ ...prev, push: !prev.push }));
            toast.success('Push notifications ' + (notifications.push ? 'disabled' : 'enabled'));
          },
        },
        {
          label: 'Task Reminders',
          description: 'Get reminded of upcoming tasks',
          toggle: notifications.reminders,
          onToggle: () => {
            setNotifications((prev) => ({ ...prev, reminders: !prev.reminders }));
          },
        },
        {
          label: 'Overdue Alerts',
          description: 'Get notified about overdue tasks',
          toggle: notifications.overdue,
          onToggle: () => {
            setNotifications((prev) => ({ ...prev, overdue: !prev.overdue }));
          },
        },
        {
          label: 'Daily Summary',
          description: 'Receive a daily task summary',
          toggle: notifications.summary,
          onToggle: () => {
            setNotifications((prev) => ({ ...prev, summary: !prev.summary }));
          },
        },
      ],
    },
    {
      title: 'Security',
      icon: Shield,
      items: [
        {
          label: 'App Lock',
          description: 'Require PIN to access app',
          action: () => setShowPinModal(true),
          subAction: localStorage.getItem('taskflow-pin-enabled') === 'true' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDisablePin();
              }}
              className="text-sm text-red-500 hover:underline"
            >
              Disable
            </button>
          ),
        },
      ],
    },
    {
      title: 'Data',
      icon: Database,
      items: [
        {
          label: 'Import Data',
          description: 'Import tasks from JSON file',
          action: handleImport,
        },
        {
          label: 'Export Backup',
          description: 'Download your data as JSON',
          action: handleExport,
          icon: Download,
        },
        {
          label: 'Clear All Data',
          description: 'Remove all stored data',
          action: handleClearData,
          icon: Trash2,
          danger: true,
        },
      ],
    },
  ];

  const isCustomItem = (item: SettingsItem): item is SettingsItemCustom => 'custom' in item;
  const isToggleItem = (item: SettingsItem): item is SettingsItemToggle => 'toggle' in item;
  const isActionItem = (item: SettingsItem): item is SettingsItemAction => 'action' in item;

  return (
    <div className="space-y-6 pb-20 lg:pb-0">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
          Settings
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Customize your TaskFlow experience
        </p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {settingsSections.map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sectionIndex * 0.1 }}
            className="card overflow-hidden"
          >
            <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
              <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
                <section.icon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {section.title}
              </h2>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {section.items.map((item, itemIndex) => (
                <div key={itemIndex} className="p-4">
                  {isCustomItem(item) ? (
                    <div className="block">
                      <span className="text-gray-900 dark:text-gray-100 font-medium">
                        {item.label}
                      </span>
                      {item.custom}
                    </div>
                  ) : isToggleItem(item) ? (
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-gray-100">
                          {item.label}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {item.description}
                        </p>
                      </div>
                      <button
                        onClick={item.onToggle}
                        className={`relative w-12 h-6 rounded-full transition-colors ${
                          item.toggle
                            ? 'bg-primary-500'
                            : 'bg-gray-200 dark:bg-gray-700'
                        }`}
                      >
                        <div
                          className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                            item.toggle ? 'left-7' : 'left-1'
                          }`}
                        />
                      </button>
                    </div>
                  ) : isActionItem(item) ? (
                    <button
                      onClick={item.action}
                      className={`flex items-center justify-between w-full text-left ${
                        item.danger ? 'text-red-600 dark:text-red-400' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {item.icon && (
                          <item.icon
                            className={`w-5 h-5 ${
                              item.danger
                                ? 'text-red-400'
                                : 'text-gray-400'
                            }`}
                          />
                        )}
                        <div>
                          <p
                            className={`font-medium ${
                              item.danger
                                ? ''
                                : 'text-gray-900 dark:text-gray-100'
                            }`}
                          >
                            {item.label}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {item.description}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.subAction}
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </button>
                  ) : null}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* App Info */}
      <div className="text-center text-sm text-gray-400 dark:text-gray-600">
        <p>TaskFlow v1.0.0</p>
        <p className="mt-1">Offline Mode - All data stored locally</p>
      </div>

      {/* PIN Modal */}
      {showPinModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="modal-overlay"
          onClick={() => setShowPinModal(false)}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="modal-content p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg">
                <Lock className="w-5 h-5 text-primary-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Set PIN Lock
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="label">Enter 4-digit PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="input-field text-center text-2xl tracking-widest"
                  placeholder="****"
                />
              </div>

              <div>
                <label className="label">Confirm PIN</label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="input-field text-center text-2xl tracking-widest"
                  placeholder="****"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowPinModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handlePinSetup}
                disabled={loading || pin.length !== 4 || pin !== confirmPin}
                className="btn-primary flex-1"
              >
                {loading ? 'Setting...' : 'Set PIN'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
