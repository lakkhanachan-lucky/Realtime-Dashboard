'use client';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({ message, onRetry }: ErrorBannerProps) {
  return (
    <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3">
      <span className="text-red-500 text-xl flex-shrink-0">⚠️</span>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-red-800">เกิดข้อผิดพลาด</p>
        <p className="text-sm text-red-600 mt-0.5 break-words">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex-shrink-0 text-sm font-medium text-red-700 hover:text-red-900 underline"
        >
          ลองใหม่
        </button>
      )}
    </div>
  );
}
