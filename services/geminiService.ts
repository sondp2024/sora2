import { GoogleGenAI, Type } from "@google/genai";
import type { SoraPrompt, SceneSuggestion, FaceReconstruction, ProductReconstruction } from '../types';

const storyboardSuggestionSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            prose_scene: { type: Type.STRING, description: "Mô tả chi tiết, mang tính điện ảnh của cảnh quay." },
            camera_shot: { type: Type.STRING, description: "Loại cỡ cảnh (VD: Cận cảnh, Toàn cảnh)." },
            motion: { type: Type.STRING, description: "Chuyển động của máy quay (VD: Tĩnh, Lia máy, Theo dõi)." }
        },
        required: ["prose_scene", "camera_shot", "motion"]
    }
};

const generatedPartsSchema = {
    type: Type.OBJECT,
    properties: {
        enhanced_prose_scenes: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Mảng các chuỗi prose_scene đã được cải thiện, mỗi chuỗi tương ứng với một cảnh quay trong đầu vào."
        },
        face_reconstruction: {
          type: Type.OBJECT,
          properties: {
            landmarks: { type: Type.OBJECT, properties: { eyes: {type: Type.STRING}, nose: {type: Type.STRING}, mouth: {type: Type.STRING}, eyebrows: {type: Type.STRING}, unique_markers: {type: Type.STRING}}},
            pose: {type: Type.STRING},
            skin_tone_palette: {type: Type.ARRAY, items: {type: Type.STRING}},
            hair_style: {type: Type.STRING},
            wardrobe_colors: {type: Type.ARRAY, items: {type: Type.STRING}},
            canonical_description: {type: Type.STRING}
          },
          description: "Phân tích chi tiết về nhân vật dựa trên hình ảnh."
        },
        product_reconstruction: {
          type: Type.OBJECT,
          properties: {
            brand: {type: Type.STRING},
            sku: {type: Type.STRING},
            shape: {type: Type.STRING},
            primary_colors: {type: Type.ARRAY, items: {type: Type.STRING}},
            label_keypoints: {type: Type.ARRAY, items: {type: Type.STRING}},
            canonical_description: {type: Type.STRING}
          },
          description: "Phân tích chi tiết về sản phẩm dựa trên hình ảnh."
        },
    }
};


const getApiKey = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        console.warn("API_KEY environment variable not set. Using mocked responses.");
    }
    return apiKey;
}

export const suggestStoryboard = async (formData: SoraPrompt): Promise<SceneSuggestion[]> => {
    const apiKey = getApiKey();
    if (!apiKey) {
        return new Promise(resolve => setTimeout(() => resolve([
            { prose_scene: "Cận cảnh khuôn mặt thanh thản của nhân vật khi họ nhấp ngụm đầu tiên trong ngày.", camera_shot: "Cận cảnh (Close-up)", motion: "Tĩnh (Static)" },
            { prose_scene: "Một cảnh quay từ trên cao xuống một bàn làm việc sạch sẽ, ngăn nắp với sản phẩm được đặt hoàn hảo bên cạnh laptop.", camera_shot: "Góc cao (High Angle)", motion: "Tĩnh (Static)" },
            { prose_scene: "Nhân vật cười nhẹ nhàng trong một cuộc gọi video, sản phẩm hiện rõ trong tay họ.", camera_shot: "Trung cảnh (Medium Shot)", motion: "Zoom chậm" },
            { prose_scene: "Ánh sáng giờ vàng chiếu qua cửa sổ, làm nổi bật những giọt nước đọng trên sản phẩm.", camera_shot: "Đặc tả (Extreme Close-up)", motion: "Dolly vào" },
            { prose_scene: "Một cảnh quay theo dõi nhân vật đi bộ qua một con phố thành phố sôi động.", camera_shot: "Toàn cảnh (Wide Shot)", motion: "Theo dõi (Tracking Shot)" },
            { prose_scene: "Nhân vật đặt sản phẩm xuống tấm thảm dã ngoại trong công viên.", camera_shot: "Trung cảnh (Medium Shot)", motion: "Nghiêng máy (Tilt) xuống" },
        ]), 1000));
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const { theme_description, global: { language }, image_input, product_input } = formData;
    
    const characterImagePart = image_input.upload?.data_base64 ? {
        inlineData: {
            mimeType: image_input.upload.mime_type || 'image/jpeg',
            data: image_input.upload.data_base64
        }
    } : null;

    const productImagePart = product_input.upload?.data_base64 ? {
        inlineData: {
            mimeType: product_input.upload.mime_type || 'image/jpeg',
            data: product_input.upload.data_base64
        }
    } : null;

    let prompt = language === 'vi'
    ? `Dựa trên chủ đề "${theme_description}", hãy tạo một storyboard gồm 6 cảnh video đậm chất điện ảnh và đa dạng. Mỗi cảnh nên khám phá một khía cạnh khác nhau của chủ đề, tạo ra một câu chuyện nhỏ có sự phát triển từ đầu đến cuối. Tránh lặp lại ý tưởng hoặc bối cảnh một cách không cần thiết. `
    : `Based on the theme "${theme_description}", create a diverse 6-shot cinematic video storyboard. Each shot should explore a different aspect of the theme, creating a mini-narrative with a beginning, middle, and end. Avoid unnecessary repetition of ideas or settings. `;

    if (characterImagePart) {
        prompt += language === 'vi'
        ? "Hãy phân tích hình ảnh nhân vật được cung cấp và đảm bảo nhân vật trong các cảnh quay trông giống hệt như vậy. "
        : "Analyze the provided character image and ensure the character in the scenes looks identical. ";
    }
    if (productImagePart) {
        prompt += language === 'vi'
        ? "Hãy phân tích hình ảnh sản phẩm và lồng ghép nó một cách tự nhiên vào các cảnh quay. "
        : "Analyze the product image and seamlessly integrate it into the scenes. ";
    }

    prompt += language === 'vi'
    ? "Với mỗi cảnh, hãy cung cấp 'prose_scene', 'camera_shot', và 'motion'. Trả về một mảng JSON hợp lệ của các đối tượng, tuân thủ nghiêm ngặt schema đã cho."
    : "For each shot, provide a 'prose_scene', 'camera_shot', and 'motion'. Respond with a valid JSON array of objects, strictly adhering to the provided schema.";
    
    const contents: any[] = [{ text: prompt }];
    if (characterImagePart) contents.push(characterImagePart);
    if (productImagePart) contents.push(productImagePart);
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: contents },
            config: {
                responseMimeType: 'application/json',
                // @ts-ignore
                responseSchema: storyboardSuggestionSchema,
            }
        });

        return JSON.parse(response.text);
    } catch (error) {
        console.error("Lỗi khi gọi API Gemini để gợi ý storyboard:", error);
        throw new Error("Không thể tạo gợi ý storyboard từ API Gemini.");
    }
};

export const generateVideoPrompt = async (formData: SoraPrompt): Promise<string> => {
    const apiKey = getApiKey();
    if (!apiKey) {
        const faceReconDesc = "Mô tả do AI tạo ra dựa trên hình ảnh.";
        const finalData = JSON.parse(JSON.stringify(formData));
        finalData.face_reconstruction = { ...formData.face_reconstruction, canonical_description: faceReconDesc };
        finalData.product_reconstruction = { canonical_description: "Mô tả do AI tạo ra dựa trên hình ảnh sản phẩm." };
        finalData.shots = formData.shots.map(s => ({...s, prompt: {...s.prompt, prose_scene: `[Cảnh do AI tạo] ${s.prompt.prose_scene}`}}));

        if (finalData.image_input?.upload?.data_base64) delete finalData.image_input.upload.data_base64;
        if (finalData.product_input?.upload?.data_base64) delete finalData.product_input.upload.data_base64;

        return new Promise(resolve => setTimeout(() => resolve(JSON.stringify(finalData, null, 2)), 1000));
    }
    
    const ai = new GoogleGenAI({ apiKey });

    const characterImagePart = formData.image_input.upload?.data_base64 ? {
        inlineData: {
            mimeType: formData.image_input.upload.mime_type || 'image/jpeg',
            data: formData.image_input.upload.data_base64
        }
    } : null;

    const productImagePart = formData.product_input.upload?.data_base64 ? {
        inlineData: {
            mimeType: formData.product_input.upload.mime_type || 'image/jpeg',
            data: formData.product_input.upload.data_base64
        }
    } : null;

    const language = formData.global.language;
    const originalProseScenes = formData.shots.map(shot => shot.prompt.prose_scene);
    let userPrompt = '';

    if (language === 'vi') {
        userPrompt = `Bạn là một trợ lý đạo diễn AI. Nhiệm vụ của bạn là nâng cao kịch bản cho video dựa trên thông tin được cung cấp.
**Bối cảnh:**
- Chủ đề chính: "${formData.theme_description}"
- Các mô tả cảnh quay gốc (để tham khảo): ${JSON.stringify(originalProseScenes)}

**Yêu cầu:**
1. **Nâng cao Kịch bản:** Dựa vào chủ đề và hình ảnh, hãy viết lại MỖI 'prose_scene' trong các cảnh quay gốc để chúng trở nên sống động, đậm chất điện ảnh, và đảm bảo tính liên tục giữa các cảnh. Mỗi mô tả cảnh cần phải độc đáo, tránh lặp lại từ ngữ và cấu trúc câu một cách máy móc. Hãy cấu trúc mỗi mô tả thành các đoạn văn ngắn, rõ ràng, tập trung vào: (1) Bối cảnh và không khí chung. (2) Hành động và biểu cảm của nhân vật. (3) Chi tiết điện ảnh quan trọng hoặc tương tác với sản phẩm (nếu có). Trả về kết quả trong một mảng JSON có tên 'enhanced_prose_scenes'. Mảng này PHẢI có cùng số lượng phần tử với mảng cảnh quay gốc.`;

        if (characterImagePart) {
            userPrompt += `\n2. **Phân tích Nhân vật:** Phân tích kỹ lưỡng hình ảnh nhân vật được cung cấp và tạo ra một đối tượng 'face_reconstruction' chi tiết, mô tả các đặc điểm chính.`;
        }
        if (productImagePart) {
            userPrompt += `\n3. **Phân tích Sản phẩm:** Phân tích kỹ lưỡng hình ảnh sản phẩm được cung cấp và tạo ra một đối tượng 'product_reconstruction' chi tiết.`;
        }
        
        userPrompt += `\n\n**Định dạng đầu ra:**
Trả về một đối tượng JSON DUY NHẤT chứa các phần đã tạo ('enhanced_prose_scenes', và 'face_reconstruction'/'product_reconstruction' nếu có). Tuân thủ nghiêm ngặt schema JSON được cung cấp. KHÔNG trả về bất kỳ văn bản, ghi chú, hay định dạng markdown nào khác ngoài đối tượng JSON.`;
    } else { // English
        userPrompt = `You are an AI assistant director. Your task is to enhance a video script based on the provided information.
**Context:**
- Main Theme: "${formData.theme_description}"
- Original Scene Descriptions (for reference): ${JSON.stringify(originalProseScenes)}

**Request:**
1. **Enhance Script:** Based on the theme and images, rewrite EACH 'prose_scene' from the original scenes to be more vivid, cinematic, and ensure continuity. Each scene description should be unique, avoiding mechanical repetition of words and sentence structures. Structure each description into short, clear paragraphs focusing on: (1) The setting and general atmosphere. (2) The character's actions and expressions. (3) Important cinematic details or product interactions (if any). Return the results in a JSON array named 'enhanced_prose_scenes'. This array MUST have the same number of elements as the original scenes array.`;
        
        if (characterImagePart) {
            userPrompt += `\n2. **Analyze Character:** Thoroughly analyze the provided character image and generate a detailed 'face_reconstruction' object describing key features.`;
        }
        if (productImagePart) {
            userPrompt += `\n3. **Analyze Product:** Thoroughly analyze the provided product image and generate a detailed 'product_reconstruction' object.`;
        }
        
        userPrompt += `\n\n**Output Format:**
Return a SINGLE JSON object containing the generated parts ('enhanced_prose_scenes', and 'face_reconstruction'/'product_reconstruction' if applicable). Strictly adhere to the provided JSON schema. DO NOT return any other text, notes, or markdown besides the JSON object.`;
    }

    const contents: ({ text: string } | { inlineData: { mimeType: string, data: string } })[] = [{ text: userPrompt }];
    if (characterImagePart) contents.push(characterImagePart);
    if (productImagePart) contents.push(productImagePart);
    
    // Dynamically build the schema based on what's requested
    const dynamicSchema = JSON.parse(JSON.stringify(generatedPartsSchema));
    const requiredProperties = ['enhanced_prose_scenes'];
    if (!characterImagePart) {
      delete dynamicSchema.properties.face_reconstruction;
    } else {
        requiredProperties.push('face_reconstruction');
    }
    if (!productImagePart) {
      delete dynamicSchema.properties.product_reconstruction;
    } else {
        requiredProperties.push('product_reconstruction');
    }
    dynamicSchema.required = requiredProperties;


    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: contents },
            config: {
                responseMimeType: 'application/json',
                // @ts-ignore
                responseSchema: dynamicSchema,
            }
        });

        const generatedData : { 
            enhanced_prose_scenes?: string[], 
            face_reconstruction?: FaceReconstruction, 
            product_reconstruction?: ProductReconstruction 
        } = JSON.parse(response.text);
        
        const finalData = JSON.parse(JSON.stringify(formData));

        if (generatedData.enhanced_prose_scenes && generatedData.enhanced_prose_scenes.length === finalData.shots.length) {
            finalData.shots.forEach((shot: any, index: number) => {
                shot.prompt.prose_scene = generatedData.enhanced_prose_scenes[index];
            });
        }
        
        if (generatedData.face_reconstruction) {
            finalData.face_reconstruction = generatedData.face_reconstruction;
        }

        if (generatedData.product_reconstruction) {
            finalData.product_reconstruction = generatedData.product_reconstruction;
        }

        if (finalData.image_input?.upload?.data_base64) {
            delete finalData.image_input.upload.data_base64;
        }
        if (finalData.product_input?.upload?.data_base64) {
            delete finalData.product_input.upload.data_base64;
        }

        return JSON.stringify(finalData, null, 2);

    } catch (error: any) {
        console.error("Lỗi khi gọi API Gemini:", error);
        let errorMessage = "Không thể tạo prompt từ API Gemini.";
        if (error.message) {
             errorMessage += `\nLý do: ${error.message}`;
        }
        // Avoid leaking overly technical stack traces to the user
        // if (error.stack) {
        //      errorMessage += `\n${error.stack}`;
        // }
        throw new Error(errorMessage);
    }
};