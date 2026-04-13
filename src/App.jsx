import React, { useEffect, useMemo, useRef, useState } from 'react';
const Plus = () => <span className="text-2xl font-bold">＋</span>;
const Trash2 = () => <span>🗑️</span>;
const CheckCircle = () => <span>✅</span>;
const Circle = () => <span>◯</span>;
const ListTodo = () => <span className="text-3xl">📝</span>;
const Palette = () => <span>🎨</span>;
const X = () => <span>✕</span>;
const Sparkles = () => <span>✨</span>;
const Loader2 = ({ className = '' }) => <span className={`text-2xl ${className}`}>⏳</span>;
const MessageSquareQuote = ({ className = '' }) => <span className={className}>💬</span>;
const ChevronLeft = () => <span>‹</span>;
const ChevronRight = () => <span>›</span>;
const CalendarDays = () => <span>📅</span>;
const Calendar = ({ className = '' }) => <span className={className}>📆</span>;

const STORAGE_KEYS = {
  tasksByDate: 'todo_apple_tasks_by_date_v3',
  theme: 'todo_apple_theme_v3',
};

const DEFAULT_TASKS = [
  { id: 1, text: 'プロジェクトの企画書作成', completed: false, category: '仕事' },
  { id: 2, text: 'ジムでトレーニング', completed: true, category: '健康' },
  { id: 3, text: 'スーパーで買い物', completed: false, category: '生活' },
];

const THEMES = {
  aurora: {
    bg: 'from-[#8fb4ff] via-[#c4b5fd] to-[#f9a8d4]',
    overlay: 'bg-white/10',
    accent: 'bg-gradient-to-r from-indigo-500 to-blue-500',
    accentSoft: 'text-indigo-600',
    ring: 'focus:ring-indigo-200',
    tag: 'bg-indigo-50/90 text-indigo-600',
    progress: 'text-indigo-500',
    selected: 'bg-white/80 text-indigo-600 shadow-md'
  },
  sky: {
    bg: 'from-[#93c5fd] via-[#dbeafe] to-[#f5f3ff]',
    overlay: 'bg-white/10',
    accent: 'bg-gradient-to-r from-sky-500 to-indigo-500',
    accentSoft: 'text-sky-600',
    ring: 'focus:ring-sky-200',
    tag: 'bg-sky-50/90 text-sky-600',
    progress: 'text-sky-500',
    selected: 'bg-white/80 text-sky-600 shadow-md'
  },
  sakura: {
    bg: 'from-[#fbcfe8] via-[#e9d5ff] to-[#bfdbfe]',
    overlay: 'bg-white/10',
    accent: 'bg-gradient-to-r from-fuchsia-500 to-rose-500',
    accentSoft: 'text-fuchsia-600',
    ring: 'focus:ring-fuchsia-200',
    tag: 'bg-fuchsia-50/90 text-fuchsia-600',
    progress: 'text-fuchsia-500',
    selected: 'bg-white/80 text-fuchsia-600 shadow-md'
  }
};

const formatDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseDateKey = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d);
};

const addDays = (dateKey, days) => {
  const date = parseDateKey(dateKey);
  date.setDate(date.getDate() + days);
  return formatDateKey(date);
};

const isTodayKey = (dateKey) => dateKey === formatDateKey(new Date());

const CATEGORY_STYLES = {
  一般: 'bg-slate-100/95 text-slate-600',
  仕事: 'bg-blue-50/95 text-blue-600',
  健康: 'bg-emerald-50/95 text-emerald-600',
  生活: 'bg-amber-50/95 text-amber-600',
  学習: 'bg-violet-50/95 text-violet-600'
};

const getCategoryClass = (category) =>
  CATEGORY_STYLES[category] || 'bg-slate-100/95 text-slate-600';

export default function App() {
  const [currentTheme, setCurrentTheme] = useState('aurora');
  const [showThemePicker, setShowThemePicker] = useState(false);
  const [showDatePickerHint, setShowDatePickerHint] = useState(false);
  const dateInputRef = useRef(null);

  const todayKey = formatDateKey(new Date());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [tasksByDate, setTasksByDate] = useState({});
  const [inputValue, setInputValue] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('一般');
  const [filter, setFilter] = useState('all');
  const [errorMessage, setErrorMessage] = useState('');
  const [isHydrated, setIsHydrated] = useState(false);

  const theme = THEMES[currentTheme];

  useEffect(() => {
    try {
      const savedTasksByDate = localStorage.getItem(STORAGE_KEYS.tasksByDate);
      const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);

      if (savedTasksByDate) {
        const parsed = JSON.parse(savedTasksByDate);
        if (parsed && typeof parsed === 'object') setTasksByDate(parsed);
      } else {
        setTasksByDate({ [todayKey]: DEFAULT_TASKS });
      }

      if (savedTheme && THEMES[savedTheme]) setCurrentTheme(savedTheme);
    } catch (error) {
      console.error('保存データの読み込みに失敗しました:', error);
      setTasksByDate({ [todayKey]: DEFAULT_TASKS });
    } finally {
      setIsHydrated(true);
    }
  }, [todayKey]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.tasksByDate, JSON.stringify(tasksByDate));
  }, [tasksByDate, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    localStorage.setItem(STORAGE_KEYS.theme, currentTheme);
  }, [currentTheme, isHydrated]);

  const tasks = tasksByDate[selectedDateKey] || [];

  const selectedDateLabel = useMemo(() => {
    const date = parseDateKey(selectedDateKey);
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    });
  }, [selectedDateKey]);

  const selectedDateShortLabel = useMemo(() => {
    const date = parseDateKey(selectedDateKey);
    return date.toLocaleDateString('ja-JP', {
      month: 'long',
      day: 'numeric',
      weekday: 'short'
    });
  }, [selectedDateKey]);

  const updateTasksForSelectedDate = (updater) => {
    setTasksByDate((prev) => {
      const currentTasks = prev[selectedDateKey] || [];
      const nextTasks = typeof updater === 'function' ? updater(currentTasks) : updater;
      return { ...prev, [selectedDateKey]: nextTasks };
    });
  };

const addTask = (e) => {
  e.preventDefault();
  if (!inputValue.trim()) return;

  const newTask = {
    id: Date.now(),
    text: inputValue.trim(),
    completed: false,
    category: selectedCategory
  };

  updateTasksForSelectedDate((prev) => [newTask, ...prev]);
  setInputValue('');
  setSelectedCategory('一般'); // ←これも追加してOK
};

  const toggleTask = (id) => {
    updateTasksForSelectedDate((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id) => {
    updateTasksForSelectedDate((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompletedTasks = () => {
    updateTasksForSelectedDate((prev) => prev.filter((t) => !t.completed));
  };

  const resetSelectedDateTasks = () => {
    const ok = window.confirm(`${selectedDateLabel} の記録を初期状態に戻しますか？`);
    if (!ok) return;
    setTasksByDate((prev) => ({
      ...prev,
      [selectedDateKey]: isTodayKey(selectedDateKey) ? DEFAULT_TASKS : []
    }));
    setErrorMessage('');
  };

  const goToPreviousDay = () => setSelectedDateKey((prev) => addDays(prev, -1));
  const goToNextDay = () => setSelectedDateKey((prev) => addDays(prev, 1));

  const goToToday = () => {
    setSelectedDateKey(todayKey);
    setShowDatePickerHint(false);
  };

  const handleDateChange = (e) => {
    const nextDate = e.target.value;
    if (!nextDate) return;
    setSelectedDateKey(nextDate);
    setShowDatePickerHint(false);
  };

  const openDatePicker = () => {
    setShowDatePickerHint(true);
    requestAnimationFrame(() => {
      if (dateInputRef.current?.showPicker) {
        dateInputRef.current.showPicker();
      } else {
        dateInputRef.current?.focus();
      }
    });
  };

  const filteredTasks = tasks.filter((t) =>
    filter === 'active' ? !t.completed : filter === 'completed' ? t.completed : true
  );

  const completedCount = tasks.filter((t) => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.bg} relative overflow-x-hidden font-sans text-slate-900 p-4 pb-10 sm:p-8 flex justify-center`}>
      <div className={`absolute inset-0 ${theme.overlay}`} />
      <div className="absolute -top-24 -left-20 h-72 w-72 rounded-full bg-white/20 blur-3xl" />
      <div className="absolute top-32 -right-16 h-72 w-72 rounded-full bg-indigo-200/30 blur-3xl" />
      <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-pink-200/20 blur-3xl" />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.45); border-radius: 9999px; }
        .glass-card {
          background: rgba(255, 255, 255, 0.52);
          backdrop-filter: blur(24px) saturate(160%);
          -webkit-backdrop-filter: blur(24px) saturate(160%);
          border: 1px solid rgba(255, 255, 255, 0.7);
          box-shadow:
            0 20px 40px rgba(31, 41, 55, 0.10),
            0 6px 18px rgba(255, 255, 255, 0.32) inset,
            0 2px 8px rgba(31, 41, 55, 0.05);
        }
        .glass-soft {
          background: rgba(255, 255, 255, 0.38);
          backdrop-filter: blur(22px) saturate(150%);
          -webkit-backdrop-filter: blur(22px) saturate(150%);
          border: 1px solid rgba(255, 255, 255, 0.62);
          box-shadow:
            0 14px 32px rgba(31, 41, 55, 0.08),
            0 4px 12px rgba(255, 255, 255, 0.22) inset;
        }
      `}</style>

      <div className="w-full max-w-md flex flex-col gap-4 z-10">
        <header className="flex justify-between items-end px-1 pt-2">
          <div>
            <p className="text-[11px] font-bold text-slate-700/80 tracking-[0.18em] uppercase mb-1">{selectedDateShortLabel}</p>
            <h1 className="text-[34px] leading-none font-extrabold tracking-tight text-slate-900">今日の予定</h1>
          </div>
          <button
            onClick={() => setShowThemePicker(!showThemePicker)}
            className="h-12 w-12 rounded-full glass-soft flex items-center justify-center text-slate-700 active:scale-[0.97] transition"
          >
            <Palette size={18} />
          </button>
        </header>

        {showThemePicker && (
          <div className="glass-card rounded-[24px] p-3 flex items-center justify-around">
            {Object.keys(THEMES).map((t) => (
              <button
                key={t}
                onClick={() => {
                  setCurrentTheme(t);
                  setShowThemePicker(false);
                }}
                className={`w-9 h-9 rounded-full transition-all active:scale-95 border-2 ${currentTheme === t ? 'border-white scale-110 shadow-md' : 'border-white/60'} bg-gradient-to-br ${THEMES[t].bg}`}
              />
            ))}
          </div>
        )}

        <div className="glass-card rounded-[28px] px-4 py-3 flex items-center justify-between gap-2">
          <button
            onClick={goToPreviousDay}
            className="h-11 w-11 rounded-full glass-soft flex items-center justify-center text-slate-700 active:scale-[0.97]"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex-1 text-center">
            <button
              onClick={openDatePicker}
              className="w-full flex flex-col items-center justify-center gap-1 active:scale-[0.99] transition"
            >
              <div className="flex items-center justify-center gap-2 text-slate-800">
                <CalendarDays size={15} />
                <p className="text-[13px] font-semibold">{selectedDateLabel}</p>
              </div>
              <span className={`text-[11px] font-semibold ${theme.accentSoft}`}>カレンダーから選択</span>
            </button>

            <input
              ref={dateInputRef}
              type="date"
              value={selectedDateKey}
              onChange={handleDateChange}
              onBlur={() => setShowDatePickerHint(false)}
              className="sr-only"
            />

            {!isTodayKey(selectedDateKey) && (
              <button onClick={goToToday} className={`mt-1 text-[12px] font-semibold ${theme.accentSoft}`}>
                今日に戻る
              </button>
            )}
          </div>

          <button
            onClick={goToNextDay}
            className="h-11 w-11 rounded-full glass-soft flex items-center justify-center text-slate-700 active:scale-[0.97]"
          >
            <ChevronRight size={18} />
          </button>
        </div>

        {showDatePickerHint && (
          <div className="glass-soft rounded-[22px] px-4 py-3 flex items-center gap-3 text-slate-700">
            <Calendar size={16} className={theme.accentSoft} />
            <p className="text-[13px] font-medium">日付を選ぶと、その日の記録へ移動します。</p>
          </div>
        )}

        <div className="glass-card rounded-[32px] p-5 flex items-center gap-4">
          <div className="relative flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 -rotate-90">
              <circle cx="32" cy="32" r="27" stroke="currentColor" strokeWidth="4.5" fill="transparent" className="text-white/50" />
              <circle
                cx="32"
                cy="32"
                r="27"
                stroke="currentColor"
                strokeWidth="4.8"
                fill="transparent"
                strokeDasharray={169.65}
                strokeDashoffset={169.65 - (169.65 * progress) / 100}
                className={`${theme.progress} transition-all duration-700`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute text-slate-900 font-bold text-sm">{Math.round(progress)}%</span>
          </div>
          <div className="flex-1">
            <span className="text-slate-900 font-bold text-[18px] tracking-tight block">Progress</span>
            <span className="text-slate-700 text-[13px] font-medium">{completedCount} / {tasks.length} 完了</span>
          </div>
        </div>

        {errorMessage && (
          <div className="glass-soft rounded-[20px] px-4 py-3 text-[13px] text-rose-600 font-semibold">
            {errorMessage}
          </div>
        )}

      <form onSubmit={addTask} className="flex flex-col gap-2">
  <div className="flex gap-2 h-14">
    <div className="relative flex-1">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="To Do"
        className={`w-full h-full rounded-[24px] px-5 pr-5 text-[16px] font-semibold text-slate-800 bg-white/42 border border-white/70 outline-none glass-soft ${theme.ring} focus:ring-4 transition placeholder:text-slate-500`}
      />
    </div>

    <button
      type="submit"
      className={`w-14 rounded-[24px] ${theme.accent} text-white active:scale-[0.98] transition flex items-center justify-center shadow-lg shadow-indigo-500/20`}
    >
      <Plus />
    </button>
  </div>

  <div className="flex gap-2 overflow-x-auto pb-1 custom-scrollbar">
    {['一般', '仕事', '健康', '生活', '学習'].map((category) => (
      <button
        key={category}
        type="button"
        onClick={() => setSelectedCategory(category)}
        className={`px-4 py-2 rounded-full text-[12px] font-semibold transition whitespace-nowrap border ${
          selectedCategory === category
            ? `${getCategoryClass(category)} border-white/80 shadow-sm`
            : 'glass-soft text-slate-700/80 border-white/50'
        }`}
      >
        {category}
      </button>
    ))}
  </div>
</form>

        <div className="glass-soft rounded-[24px] p-1 flex">
          {['all', 'active', 'completed'].map((id) => (
            <button
              key={id}
              onClick={() => setFilter(id)}
              className={`flex-1 py-2.5 text-[13px] font-semibold rounded-[18px] transition ${filter === id ? theme.selected : 'text-slate-700/75'}`}
            >
              {id === 'all' ? 'すべて' : id === 'active' ? '実行中' : '完了'}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between px-1">
          <p className="text-[12px] text-slate-700/80 font-medium">日付ごとに記録されます</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={clearCompletedTasks}
              className="text-[12px] text-slate-700/80 hover:text-slate-900 transition font-medium"
            >
              完了を削除
            </button>
            <button
              type="button"
              onClick={resetSelectedDateTasks}
              className="text-[12px] text-rose-500 hover:text-rose-600 transition font-medium"
            >
              この日を初期化
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 overflow-y-auto max-h-[48vh] pb-24 pr-0.5 custom-scrollbar">
          {filteredTasks.length === 0 ? (
            <div className="glass-soft rounded-[28px] py-14 text-center flex flex-col items-center gap-3 text-slate-700/70">
              <ListTodo size={36} />
              <p className="font-medium text-sm">この日のタスクはありません</p>
            </div>
          ) : (
            filteredTasks.map((t) => (
              <div
                key={t.id}
                className={`glass-card rounded-[28px] px-4 py-4 flex items-center gap-4 transition ${t.completed ? 'opacity-60' : 'opacity-100'}`}
              >
                <button
                  onClick={() => toggleTask(t.id)}
                  className={`transition active:scale-[0.96] ${t.completed ? theme.accentSoft : 'text-slate-300'}`}
                >
                  {t.completed ? <CheckCircle size={26} /> : <Circle size={26} />}
                </button>
                <div className="flex-1 overflow-hidden" onClick={() => toggleTask(t.id)}>
                  <p className={`text-[15px] font-semibold truncate tracking-tight ${t.completed ? 'line-through text-slate-500' : 'text-slate-800'}`}>
                    {t.text}
                  </p>
                  <span className={`text-[10px] px-2.5 py-1 rounded-full inline-block mt-1.5 font-semibold ${t.completed ? 'bg-slate-100/90 text-slate-400' : theme.tag}`}>
                    {t.category}
                  </span>
                </div>
                <button
                  onClick={() => deleteTask(t.id)}
                  className="p-2 text-slate-300 active:text-rose-500 transition"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}