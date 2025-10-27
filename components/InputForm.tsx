import React from 'react';
import type { SoraPrompt, Shot } from '../types';
import { ImageUploader } from './ImageUploader';
import { ShotEditor } from './ShotEditor';
import { createNewShot } from '../constants';
import { PlusIcon } from './icons/PlusIcon';
import { LightBulbIcon } from './icons/LightBulbIcon';


interface InputFormProps {
    formData: SoraPrompt;
    onFormChange: (formData: SoraPrompt) => void;
    onSuggestStoryboard: () => void;
    isSuggesting: boolean;
}

export const InputForm: React.FC<InputFormProps> = ({ formData, onFormChange, onSuggestStoryboard, isSuggesting }) => {
    
    const handleInputChange = <K extends keyof SoraPrompt, V extends SoraPrompt[K]>(
        key: K,
        value: V
    ) => {
        onFormChange({ ...formData, [key]: value });
    };

    const handleNestedChange = <
        PKey extends 'remix' | 'global',
        CKey extends keyof SoraPrompt[PKey]
    >(
        parentKey: PKey, 
        childKey: CKey, 
        value: SoraPrompt[PKey][CKey]
    ) => {
        const parentObject = formData[parentKey] || {};
        handleInputChange(parentKey, { ...parentObject, [childKey]: value });
    };
    
    const handleShotChange = (index: number, updatedShot: Shot) => {
        const newShots = [...formData.shots];
        newShots[index] = updatedShot;
        handleInputChange('shots', newShots);
    };

    const addShot = () => {
        const newShots = [...formData.shots, createNewShot()];
        handleInputChange('shots', newShots);
    };

    const removeShot = (index: number) => {
        if (formData.shots.length <= 1) return; // Prevent removing the last shot
        const newShots = formData.shots.filter((_, i) => i !== index);
        handleInputChange('shots', newShots);
    };

    return (
        <div className="space-y-6">
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <h2 className="text-xl font-bold mb-4 border-b border-gray-700 pb-2 text-purple-300">Chi tiết Dự án</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Tên Dự án</label>
                        <input
                            type="text"
                            value={formData.project}
                            onChange={(e) => handleInputChange('project', e.target.value)}
                            className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-400 mb-1">Ngôn ngữ</label>
                        <select
                            value={formData.global.language}
                            onChange={(e) => handleNestedChange('global', 'language', e.target.value as 'vi' | 'en')}
                            className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        >
                            <option value="vi">Tiếng Việt</option>
                            <option value="en">Tiếng Anh</option>
                        </select>
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Mô tả Chủ đề</label>
                    <textarea
                        value={formData.theme_description}
                        onChange={(e) => handleInputChange('theme_description', e.target.value)}
                        rows={3}
                        className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        placeholder="VD: Một du khách đơn độc tìm thấy những khoảnh khắc bình yên trong một thành phố nhộn nhịp, được tiếp thêm năng lượng từ đồ uống yêu thích."
                    />
                </div>
            </div>
            
            <div className="space-y-6">
                <ImageUploader
                    title="Ảnh Nhân vật (Character)"
                    inputData={formData.image_input}
                    onDataChange={(data) => handleInputChange('image_input', data)}
                    disclaimer="Lưu ý: Ảnh này chỉ dùng để AI phân tích tạo mô tả. Do chính sách của Sora, bạn sẽ không tải lên lại ảnh này."
                />
                <ImageUploader
                    title="Ảnh Sản phẩm (Product)"
                    inputData={formData.product_input}
                    onDataChange={(data) => handleInputChange('product_input', data)}
                />
            </div>
            
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
                <div className="flex flex-wrap justify-between items-center gap-4 mb-4 border-b border-gray-700 pb-2">
                    <h2 className="text-xl font-bold text-purple-300">Chuỗi Cảnh quay (tổng cộng {formData.shots.reduce((acc, s) => acc + s.seconds, 0)}s)</h2>
                    <div className="flex items-center gap-2">
                        <button onClick={onSuggestStoryboard} disabled={!formData.theme_description || isSuggesting} className="flex items-center gap-2 bg-yellow-600/50 hover:bg-yellow-600 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-3 rounded-md transition-colors text-sm">
                           {isSuggesting ? (
                             <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                               <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                               <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                             </svg>
                           ) : (
                             <LightBulbIcon />
                           )}
                           Tạo Storyboard bằng AI
                        </button>
                         <button onClick={addShot} className="flex items-center gap-2 bg-purple-600/50 hover:bg-purple-600 text-white font-bold py-2 px-3 rounded-md transition-colors text-sm">
                            <PlusIcon /> Thêm Cảnh
                        </button>
                    </div>
                </div>
                <div className="space-y-4">
                    {formData.shots.map((shot, index) => (
                        <ShotEditor
                            key={shot.id}
                            shot={shot}
                            shotIndex={index}
                            onShotChange={(updatedShot) => handleShotChange(index, updatedShot)}
                            onRemoveShot={() => removeShot(index)}
                            isRemovable={formData.shots.length > 1}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};