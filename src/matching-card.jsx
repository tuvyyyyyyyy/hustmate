import { useState, useEffect } from 'react';
import { supabase } from '../supabase-client';

export default function MatchingCard() {
  const [students, setStudents] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // 1. Tự động lấy danh sách sinh viên từ bảng users trên Supabase
  useEffect(() => {
    async function fetchStudents() {
      setLoading(true);
      const { data, error } = await supabase
        .from('users')
        .select('*');

      if (error) {
        console.error('Lỗi lấy dữ liệu từ Supabase:', error.message);
      } else if (data) {
        console.log('Dữ liệu Supabase tải về thành công:', data);
        setStudents(data);
      }
      setLoading(false);
    }

    fetchStudents();
  }, []);

  // Xử lý khi bấm Kết nối hoặc Bỏ qua
  // Xử lý khi bấm Kết nối hoặc Bỏ qua và lưu vào Supabase
  const handleAction = async (type) => {
    const targetStudent = students[currentIndex];
    if (!targetStudent) return;

    // Chuyển ngay sang thẻ tiếp theo để giao diện mượt mà
    setCurrentIndex((prev) => prev + 1);

    // Gửi bản ghi lên Supabase
    try {
      const { error } = await supabase
        .from('matches')
        .insert([
          {
            user_id_1: 'current_user', // Tạm thời dùng ID giả lập cho bạn
            user_id_2: targetStudent.id,
            status: type === 'connect' ? 'accepted' : 'passed'
          }
        ]);

      if (error) {
        console.error('Lỗi khi lưu kết nối:', error.message);
      } else {
        console.log(`Đã lưu thành công hành động ${type} cho:`, targetStudent.full_name);
      }
    } catch (err) {
      console.error('Lỗi ngoại lệ:', err);
    }
  };

  // Trạng thái khi đang tải dữ liệu
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500 font-medium animate-pulse">Đang tải hồ sơ sinh viên từ Supabase...</p>
      </div>
    );
  }

  // Khi đã quẹt hết danh sách sinh viên
  if (!students || currentIndex >= students.length) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-sm border border-slate-100">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Đã xem hết hồ sơ!</h2>
          <p className="text-sm text-slate-500 mb-6">Hiện không còn hồ sơ bạn bè nào mới.</p>
          <button
            onClick={() => setCurrentIndex(0)}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition duration-200"
          >
            Xem lại từ đầu
          </button>
        </div>
      </div>
    );
  }

  const currentStudent = students[currentIndex];
  const avatarUrl = currentStudent?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentStudent?.full_name || 'HUST'}`;

  // Giao diện hiển thị thẻ kết nối
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      {/* Khung Card chính */}
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden flex flex-col">
        
        {/* Ảnh đại diện */}
        <div className="relative w-full h-80 bg-slate-100">
          <img
            src={avatarUrl}
            alt={currentStudent.full_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute top-4 left-4">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
              currentStudent.role === 'local' 
                ? 'bg-blue-600/90 text-white backdrop-blur-sm' 
                : 'bg-emerald-600/90 text-white backdrop-blur-sm'
            }`}>
              {currentStudent.role === 'local' ? 'Sinh viên HUST' : 'Exchange Student'}
            </span>
          </div>
        </div>

        {/* Thông tin sinh viên */}
        <div className="p-6 flex flex-col gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{currentStudent.full_name}</h1>
            <p className="text-xs text-slate-400 mt-0.5">{currentStudent.email}</p>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
            {currentStudent.bio || 'Chưa cập nhật phần giới thiệu bản thân.'}
          </p>

          {/* Hai nút hành động: Bỏ qua và Kết nối */}
          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => handleAction('pass')}
              className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 hover:border-slate-300 transition duration-150"
            >
              Bỏ qua
            </button>
            <button
              onClick={() => handleAction('connect')}
              className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 shadow-md shadow-red-200 transition duration-150"
            >
              Kết nối
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
