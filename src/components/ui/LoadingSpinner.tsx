'use client';

export function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <div className="relative">
        <div className="h-16 w-16 rounded-full border-4 border-indigo-100" />
        <div className="absolute inset-0 h-16 w-16 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
      </div>
      <div className="text-center">
        <p className="text-lg font-semibold text-gray-700">กำลังโหลดข้อมูล</p>
        <p className="text-sm text-gray-400 mt-1">กำลังดึงข้อมูลจาก Google Sheet...</p>
      </div>
    </div>
  );
}
