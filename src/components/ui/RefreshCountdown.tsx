'use client';

interface RefreshCountdownProps {
  countdown: number;
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onRefresh: () => void;
}

export function RefreshCountdown({ countdown, lastUpdated, isRefreshing, onRefresh }: RefreshCountdownProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('th-TH', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
      {lastUpdated && (
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse-slow" />
          อัพเดทล่าสุด: {formatTime(lastUpdated)}
        </span>
      )}
      <span className="text-gray-300">•</span>
      {isRefreshing ? (
        <span className="flex items-center gap-1.5 text-indigo-600">
          <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          กำลังรีเฟรช...
        </span>
      ) : (
        <span>รีเฟรชใน {countdown} วินาที</span>
      )}
      <button
        onClick={onRefresh}
        disabled={isRefreshing}
        className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 disabled:opacity-40 transition-colors"
        title="รีเฟรชทันที"
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        รีเฟรช
      </button>
    </div>
  );
}
