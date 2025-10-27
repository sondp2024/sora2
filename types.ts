// Fix: Replaced incorrect constant definitions and circular imports with proper type interface definitions.
export interface ImageInput {
    method: 'upload' | 'url';
    upload?: {
        filename?: string;
        mime_type?: 'image/jpeg' | 'image/png' | 'image/webp';
        data_base64?: string;
    };
    url?: {
        href?: string;
    };
}

export interface Shot {
  id: string;
  seconds: number;
  prompt: {
    prose_scene: string;
    cinematography: {
      camera_shot: string;
      angle: string;
      depth_of_field: string;
      motion: string;
    };
    lighting_palette: {
      quality_of_light: string;
      palette_anchors: string[];
    };
    beats: string[];
    dialogue: string[];
    continuity: string;
    negative_bans: string[];
  };
  product_placement: {
    visibility: string;
    framing: string;
    approx_position: string;
    scale: string;
    hand_interaction: string;
    label_visibility: string;
  };
}

export interface FaceReconstruction {
    landmarks: {
        eyes: string;
        nose: string;
        mouth: string;
        eyebrows: string;
        unique_markers: string;
    };
    pose: string;
    skin_tone_palette: string[];
    hair_style: string;
    wardrobe_colors: string[];
    canonical_description: string;
}

export interface ProductReconstruction {
    brand: string;
    sku: string;
    shape: string;
    primary_colors: string[];
    label_keypoints: string[];
    canonical_description: string;
}

export interface SceneSuggestion {
    prose_scene: string;
    camera_shot: string;
    motion: string;
}

export interface SoraPrompt {
    project: string;
    model: string;
    theme_description: string;
    remix: {
        previous_video_id: string;
        change_note: string;
    };
    image_input: ImageInput;
    product_input: ImageInput;
    global: {
        size: string;
        fps: number;
        language: 'en' | 'vi';
    };
    shots: Shot[];
    face_reconstruction?: FaceReconstruction;
    product_reconstruction?: ProductReconstruction;
}