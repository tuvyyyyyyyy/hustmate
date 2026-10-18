import toast from 'react-hot-toast';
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
        toast.error('Cannot load student list!');
      } else if (data) {
        console.log('Dữ liệu Supabase tải về thành công:', data);
        setStudents(data);
      }
      setLoading(false);
    }

    fetchStudents();
  }, []);

  // 2. Xử lý khi bấm Kết nối hoặc Bỏ qua và lưu vào Supabase
  const handleAction = async (type) => {
    const targetStudent = students[currentIndex];
    if (!targetStudent) return;

    // Bắn thông báo Toast ngay khi người dùng bấm nút
    if (type === 'connect') {
      toast.success(`Friend request sent to ${targetStudent.full_name}!`);
    } else {
      toast('Profile skipped.', { icon: '👋' });
    }

    // Chuyển ngay sang thẻ tiếp theo để giao diện mượt mà
    setCurrentIndex((prev) => prev + 1);

    // Gửi bản ghi lên Supabase
    try {
      const { error } = await supabase
        .from('matches')
        .insert([
          {
            user_id_1: 'current_user', // Tạm thời dùng ID giả lập
            user_id_2: targetStudent.id,
            status: type === 'connect' ? 'accepted' : 'passed'
          }
        ]);

      if (error) {
        console.error('Lỗi khi lưu kết nối:', error.message);
        toast.error('Chưa thể lưu vào hệ thống!');
      } else {
        console.log(`Đã lưu thành công hành động ${type} cho:`, targetStudent.full_name);
      }
    } catch (err) {
      console.error('Lỗi ngoại lệ:', err);
    }
  };

  // Trạng thái khi đang tải dữ liệu (Loading Spinner cho bước 5.1)
  if (loading) {
    return (
      <div className="w-full max-w-sm min-h-[460px] bg-white rounded-3xl border border-gray-200/80 shadow-sm flex flex-col items-center justify-center space-y-3 p-8">
        <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-500 font-medium text-sm">Loading peer profiles...</p>
      </div>
    );
  }

  // Khi đã quẹt hết danh sách sinh viên
  if (!students || currentIndex >= students.length) {
    return (
      <div className="w-full max-w-sm min-h-[460px] flex items-center justify-center">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-md border border-slate-100">
          <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            ✓
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">All profiles viewed!</h2>
          <p className="text-sm text-slate-500 mb-6">No new friends to show right now.</p>
          <button
            onClick={() => setCurrentIndex(0)}
            className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition duration-200 cursor-pointer shadow-md shadow-red-200"
          >
            Restart
          </button>
        </div>
      </div>
    );
  }

  const currentStudent = students[currentIndex];
  const avatarUrl = currentStudent?.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${currentStudent?.full_name || 'HUST'}`;

  // Giao diện hiển thị thẻ kết nối
  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      {/* Khung Card chính */}
      <div className="w-full bg-white rounded-3xl shadow-lg border border-slate-100 overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-200">
        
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
              {currentStudent.role === 'local' ? 'Local Student' : 'Exchange Student'}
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
            {currentStudent.bio || 'Bio not updated.'}
          </p>

          {/* Hai nút hành động: Bỏ qua và Kết nối */}
          <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-100">
            <button
              onClick={() => handleAction('pass')}
              className="w-full py-3 rounded-xl border-2 border-slate-200 text-slate-600 font-semibold hover:bg-slate-50 hover:border-slate-300 transition duration-150 active:scale-95 cursor-pointer"
            >
              Bỏ qua
            </button>
            <button
              onClick={() => handleAction('connect')}
              className="w-full py-3 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700 shadow-md shadow-red-200 transition duration-150 active:scale-95 cursor-pointer"
            >
              Kết nối
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}