import { useState } from 'react';
import studentsData from './hustmate_mock-data.json';

export default function MatchingCard() {
  const [currentIndex, setCurrentIndex] = useState(0);

  const currentStudent = studentsData[currentIndex];

  const handleAction = (type) => {
    if (type === 'pass') {
      console.log(`Passed: ${currentStudent.full_name}`);
    } else {
      console.log(`Connected with: ${currentStudent.full_name}`);
    }
    setCurrentIndex((prev) => prev + 1);
  };

  // Màn hình khi đã duyệt hết danh sách sinh viên
  if (currentIndex >= studentsData.length) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-lg border border-slate-100">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            ✓
          </div>
          <h3 className="text-xl font-bold text-slate-800">You're All Caught Up!</h3>
          <p className="text-sm text-slate-500 mt-2">
            No more student profiles available at the moment. Check back later for new peers!
          </p>
          <button
            onClick={() => setCurrentIndex(0)}
            className="mt-6 w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-semibold shadow-md shadow-red-200 transition-all active:scale-[0.98]"
          >
            Review Profiles Again
          </button>
        </div>
      </div>
    );
  }

  // Tạo avatar từ tên (fallback trực quan và đẹp mắt)
  const avatarUrl = `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(
    currentStudent.full_name
  )}&backgroundColor=fecdd3,fed7aa,fef08a,bbf7d0,bfdbfe`;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 font-sans">
      {/* Tiêu đề điều hướng nhỏ phía trên */}
      <div className="w-full max-w-sm flex justify-between items-center mb-4 px-2">
        <div>
          <h1 className="text-xl font-black text-red-600 tracking-tight">HUSTMATE</h1>
          <p className="text-xs text-slate-500">Peer & Buddy Matching</p>
        </div>
        <span className="text-xs font-semibold bg-white border border-slate-200 text-slate-600 px-2.5 py-1 rounded-full shadow-sm">
          {currentIndex + 1} / {studentsData.length}
        </span>
      </div>

      {/* Profile Card */}
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden flex flex-col transition-all">
        {/* Header ảnh và Tag vai trò */}
        <div className="relative h-44 bg-gradient-to-tr from-red-600 to-rose-400 flex items-center justify-center">
          <img
            src={avatarUrl}
            alt={currentStudent.full_name}
            className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white object-cover mt-6"
          />
          <span
            className={`absolute top-4 right-4 text-[11px] font-bold tracking-wider uppercase px-3 py-1 rounded-full text-white shadow-sm ${
              currentStudent.role === 'mentor' ? 'bg-amber-500' : 'bg-blue-600'
            }`}
          >
            {currentStudent.role}
          </span>
          <span className="absolute top-4 left-4 text-[11px] font-medium bg-black/20 backdrop-blur-md px-2.5 py-1 rounded-full text-white">
            ID: {currentStudent.student_id}
          </span>
        </div>

        {/* Nội dung thông tin sinh viên */}
        <div className="px-6 pt-8 pb-5 flex-1">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-800">{currentStudent.full_name}</h2>
            <p className="text-xs text-slate-500 font-medium mt-1 leading-snug">
              {currentStudent.faculty}
            </p>
          </div>

          <hr className="my-4 border-slate-100" />

          {/* Availability Info */}
          <div className="space-y-2 text-xs text-slate-600 mb-4 bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex items-start gap-2">
              <span className="font-semibold text-slate-700 min-w-[70px]">Format:</span>
              <span className="text-slate-600">{currentStudent.availability.preferred_mode}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-semibold text-slate-700 min-w-[70px]">Days:</span>
              <span className="text-slate-600">
                {currentStudent.availability.days.join(', ')}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-semibold text-slate-700 min-w-[70px]">Time:</span>
              <span className="text-slate-600">
                {currentStudent.availability.time_slots.join(' | ')}
              </span>
            </div>
          </div>

          {/* Interests Tags */}
          <div>
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
              Interests & Skills
            </p>
            <div className="flex flex-wrap gap-1.5">
              {currentStudent.interests.map((tag, idx) => (
                <span
                  key={idx}
                  className="text-xs font-medium bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200/60"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons: Pass & Connect */}
        <div className="flex items-center justify-center gap-6 px-6 pb-6 pt-1">
          <button
            onClick={() => handleAction('pass')}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 font-semibold text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <span className="text-base text-slate-400">✕</span> Pass
          </button>

          <button
            onClick={() => handleAction('connect')}
            className="flex-1 py-3 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm shadow-md shadow-red-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <span>Connect</span>
            <span className="text-base">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}

