import React from 'react';
import { ShieldCheckIcon } from './icons/ShieldCheckIcon';

interface TermsOfServiceModalProps {
    onAccept: () => void;
    onClose: () => void;
}

export const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({ onAccept, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all border border-purple-500/50">
                <div className="p-6 border-b border-gray-700 flex items-center gap-4">
                    <ShieldCheckIcon className="h-8 w-8 text-purple-400" />
                    <div>
                        <h2 className="text-2xl font-bold text-purple-400">Điều khoản Dịch vụ & Sử dụng AI</h2>
                        <p className="text-gray-400 mt-1">Vui lòng đọc và chấp nhận để tiếp tục.</p>
                    </div>
                </div>
                <div className="p-6 max-h-[60vh] overflow-y-auto text-gray-300 space-y-4 text-sm">
                    <p>
                        Công cụ này sử dụng AI tạo sinh (Google Gemini) để tạo prompt video. Bằng cách sử dụng dịch vụ này, bạn đồng ý với các điều sau:
                    </p>
                    <ul className="list-disc list-inside space-y-2 pl-4">
                        <li>
                            <strong>Không đảm bảo:</strong> Nội dung được tạo ra bởi AI và có thể chứa thông tin không chính xác, thiên vị hoặc kết quả không mong muốn. Chúng tôi không chịu trách nhiệm về kết quả đầu ra.
                        </li>
                        <li>
                            <strong>Sử dụng dữ liệu:</strong> Thông tin bạn cung cấp (mô tả chủ đề, hình ảnh tải lên) sẽ được gửi đến API Google Gemini để xử lý. Không tải lên thông tin cá nhân nhạy cảm hoặc bí mật.
                        </li>
                        <li>
                           <strong>Sử dụng có trách nhiệm:</strong> Bạn đồng ý không sử dụng công cụ này để tạo ra nội dung có hại, phi đạo đức, bất hợp pháp hoặc xúc phạm. Bạn hoàn toàn chịu trách nhiệm về việc sử dụng cuối cùng của các prompt được tạo ra.
                        </li>
                         <li>
                           <strong>Khóa API:</strong> Ứng dụng này yêu cầu một `process.env.API_KEY` để hoạt động. Bạn có trách nhiệm bảo mật và quản lý khóa API của riêng mình.
                        </li>
                    </ul>
                     <p className="font-semibold text-yellow-400">
                        Đây là một ứng dụng demo. Tất cả nội dung được tạo ra cần được xem xét cẩn thận trước khi sử dụng trong bất kỳ môi trường sản xuất nào.
                    </p>
                </div>
                 <div className="p-6 bg-gray-800/50 border-t border-gray-700 flex justify-end gap-4">
                    <button onClick={onClose} className="px-6 py-2 rounded-md bg-gray-600 hover:bg-gray-500 text-white font-semibold transition-colors">
                        Hủy
                    </button>
                    <button onClick={onAccept} className="px-6 py-2 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors">
                        Tôi Hiểu &amp; Chấp nhận
                    </button>
                </div>
            </div>
        </div>
    );
};