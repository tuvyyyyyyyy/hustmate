import { useState } from 'react';
import { LanguageContext } from './language-context';

const strings = {
  vi: {
    'Find Peers': 'Tìm bạn', 'Hangouts': 'Hoạt động', 'Campus Guide': 'Cẩm nang quanh trường',
    'Messages': 'Tin nhắn', 'Your Profile': 'Hồ sơ', 'Settings': 'Cài đặt', 'Sign Out': 'Đăng xuất',
    'Sign In': 'Đăng nhập', 'Sign Up': 'Đăng ký', 'Create Account': 'Tạo tài khoản',
    'Full Name': 'Họ và tên', 'HUST Student Email': 'Email sinh viên HUST', 'Password': 'Mật khẩu',
    'Already have an account? Sign in': 'Đã có tài khoản? Đăng nhập',
    "Don't have an account? Sign up": 'Chưa có tài khoản? Đăng ký',
    'What are you interested in?': 'Bạn quan tâm đến điều gì?',
    'Choose a few topics so we can show relevant peers and hangouts. You can edit these later.': 'Chọn vài chủ đề để nhận gợi ý bạn bè và hoạt động phù hợp. Bạn có thể sửa sau.',
    'Continue': 'Tiếp tục', 'Welcome to HUSTMATE': 'Chào mừng đến HUSTMATE',
    'Start exploring': 'Bắt đầu khám phá', 'Language': 'Ngôn ngữ',
    'Choose the language used in the app.': 'Chọn ngôn ngữ hiển thị trong ứng dụng.',
    'Why you match': 'Vì sao phù hợp', 'Shared interests': 'Sở thích chung',
    'Connection goals': 'Mục tiêu kết nối', 'Languages': 'Ngôn ngữ',
    'No shared preferences yet. Add interests, goals and languages to your profile for better matches.': 'Chưa có điểm chung. Hãy thêm sở thích, mục tiêu và ngôn ngữ vào hồ sơ.',
    'Pass': 'Bỏ qua', 'Connect': 'Kết nối', 'All profiles viewed!': 'Đã xem hết hồ sơ!',
    'Refresh Peer List': 'Tải lại danh sách', 'HUST Hangouts': 'Hoạt động HUST',
    'Post a Hangout': 'Đăng hoạt động', 'My Hangouts': 'Hoạt động của tôi',
    'No hangouts found': 'Không tìm thấy hoạt động', "I'm Interested / Join": 'Tôi muốn tham gia',
    'Join this Hangout': 'Tham gia hoạt động', 'Confirm & Connect': 'Xác nhận tham gia',
    'Edit Profile': 'Sửa hồ sơ', 'Your Profile & Connections': 'Hồ sơ và kết nối',
    'Friends': 'Bạn bè', 'Received': 'Đã nhận', 'Sent': 'Đã gửi',
    'Accept': 'Chấp nhận', 'Decline': 'Từ chối', 'Withdraw': 'Thu hồi',
    'Chat': 'Trò chuyện', 'Type a message...': 'Nhập tin nhắn...',
    'Save Changes': 'Lưu thay đổi', 'Cancel': 'Hủy', 'Interests & Skills': 'Sở thích và kỹ năng',
    'Availability': 'Thời gian rảnh', 'Bio': 'Giới thiệu', 'Faculty / School': 'Khoa / Trường',
    'HUST Student Guide': 'Cẩm nang sinh viên HUST', 'Around Campus': 'Quanh trường',
    'Best places to study & hang out near campus': 'Địa điểm học tập và gặp gỡ gần trường',
    'Suggest a Place': 'Đề xuất địa điểm',
    'Find companions for coffee, study sessions, sports, and city walks.': 'Tìm bạn đi cà phê, học nhóm, chơi thể thao và khám phá thành phố.',
    'No notifications yet.': 'Chưa có thông báo.', 'Notifications': 'Thông báo',
    'Approve': 'Duyệt', 'Approved': 'Đã duyệt', 'Declined': 'Đã từ chối', 'Your activity': 'Hoạt động của bạn',
    'Requested': 'Đã gửi yêu cầu', 'No messages yet. Say hello!': 'Chưa có tin nhắn. Hãy gửi lời chào!',
    'Select a friend to open a conversation.': 'Chọn một người bạn để mở cuộc trò chuyện.',
    'Connect with a peer to start chatting.': 'Kết nối với bạn mới để bắt đầu trò chuyện.',
    'Send': 'Gửi', 'Loading messages...': 'Đang tải tin nhắn...',
    'Loading HUSTMATE...': 'Đang tải HUSTMATE...',
    'You have connected or viewed all available student peers for now. Check back later or view your pending invitations in Your Profile!': 'Bạn đã xem hết hồ sơ hiện có. Hãy quay lại sau hoặc xem lời mời trong Hồ sơ.',
    'Loading peer profiles...': 'Đang tải hồ sơ...',
    'Failed to load profiles': 'Không tải được hồ sơ', 'Try Again': 'Thử lại',
    'HUST Student': 'Sinh viên HUST',
    'Search places, food, spots...': 'Tìm địa điểm, món ăn...',
    'Search activities, place...': 'Tìm hoạt động, địa điểm...',
    'Clear Filters': 'Xóa bộ lọc',
    'Publish Hangout': 'Đăng hoạt động',
    'Location': 'Địa điểm', 'Description': 'Mô tả', 'Date and Time': 'Ngày và giờ',
    'Title': 'Tiêu đề', 'Category': 'Danh mục',
    'Edit': 'Sửa', 'Delete': 'Xóa', 'Edit Hangout': 'Sửa hoạt động', 'Host unavailable': 'Không có người tổ chức'
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => localStorage.getItem('hustmate_language') || 'en');
  const setLanguage = (value) => {
    setLanguageState(value);
    localStorage.setItem('hustmate_language', value);
  };
  const t = (key) => strings[language]?.[key] || key;
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}

