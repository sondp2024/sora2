import { v4 as uuidv4 } from 'uuid';
import type { SoraPrompt, Shot } from './types';

export const createNewShot = (): Shot => ({
  id: uuidv4(),
  seconds: 8,
  prompt: {
    prose_scene: '',
    cinematography: {
      camera_shot: 'Trung cảnh (Medium Shot)',
      angle: 'Ngang tầm mắt (Eye Level)',
      depth_of_field: 'nông',
      motion: 'Tĩnh (Static)',
    },
    lighting_palette: {
      quality_of_light: 'ánh sáng tự nhiên, dịu nhẹ',
      palette_anchors: ['giờ vàng', 'tông màu ấm'],
    },
    beats: [],
    dialogue: [],
    continuity: 'Nhân vật đang mặc áo khoác xanh.',
    negative_bans: ['không có cảnh chuyển đột ngột', 'không rung máy'],
  },
  product_placement: {
    visibility: 'tinh tế',
    framing: 'ở hậu cảnh',
    approx_position: 'trung tâm-phải',
    scale: 'thực tế',
    hand_interaction: 'không',
    label_visibility: 'nhìn thấy một phần',
  },
});

export const INITIAL_FORM_DATA: SoraPrompt = {
    project: 'Video Sản phẩm Tuyệt vời của Tôi',
    model: 'sora-2-plus-face-lock-v1',
    theme_description: 'Một du khách đơn độc tìm thấy những khoảnh khắc bình yên trong một thành phố nhộn nhịp, được tiếp thêm năng lượng từ đồ uống yêu thích.',
    remix: {
        previous_video_id: '',
        change_note: '',
    },
    image_input: {
        method: 'upload',
        upload: {},
        url: {},
    },
    product_input: {
        method: 'upload',
        upload: {},
        url: {},
    },
    global: {
        size: '1080p',
        fps: 24,
        language: 'vi',
    },
    shots: Array.from({ length: 9 }, createNewShot),
};

export const CINEMATOGRAPHY_OPTIONS = {
    camera_shot: [
        'Toàn cảnh (Wide Shot)',
        'Trung cảnh (Medium Shot)',
        'Cận cảnh (Close-up)',
        'Đặc tả (Extreme Close-up)',
        'Cảnh qua vai (Over-the-shoulder)',
    ],
    angle: [
        'Ngang tầm mắt (Eye Level)',
        'Góc cao (High Angle)',
        'Góc thấp (Low Angle)',
        'Góc nhìn của nhân vật (POV)',
        'Góc nghiêng (Dutch Angle)',
    ],
    motion: [
        'Tĩnh (Static)',
        'Lia máy (Pan)',
        'Nghiêng máy (Tilt)',
        'Dolly',
        'Zoom',
        'Theo dõi (Tracking Shot)',
    ],
};
