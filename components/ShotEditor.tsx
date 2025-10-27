import React, { useState } from 'react';
import type { Shot } from '../types';
import { TrashIcon } from './icons/TrashIcon';
import { SelectWithCustom } from './SelectWithCustom';
import { CINEMATOGRAPHY_OPTIONS } from '../constants';

interface ShotEditorProps {
    shot: Shot;
    shotIndex: number;
    onShotChange: (shot: Shot) => void;
    onRemoveShot: () => void;
    isRemovable: boolean;
}

export const ShotEditor: React.FC<ShotEditorProps> = ({ shot, shotIndex, onShotChange, onRemoveShot, isRemovable }) => {
    const [isOpen, setIsOpen] = useState(shotIndex === 0);

    const handleFieldChange = (field: keyof Shot, value: any) => {
        onShotChange({ ...shot, [field]: value });
    };

    const handlePromptChange = (field: keyof Shot['prompt'], value: any) => {
        onShotChange({ ...shot, prompt: { ...shot.prompt, [field]: value } });
    };
    
    const handleCinematographyChange = (field: keyof Shot['prompt']['cinematography'], value: string) => {
        onShotChange({
            ...shot,
            prompt: {
                ...shot.prompt,
                cinematography: {
                    ...shot.prompt.cinematography,
                    [field]: value
                }
            }
        });
    };

    return (
        <div className="bg-gray-700/50 rounded-lg border border-gray-600 overflow-hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left p-4 bg-gray-700 hover:bg-gray-600 flex justify-between items-center">
                <h3 className="font-bold text-lg">Cảnh {shotIndex + 1} <span className="text-gray-400 text-sm font-normal">({shot.seconds} giây)</span></h3>
                <div className="flex items-center gap-2">
                    {isRemovable && <button onClick={(e) => { e.stopPropagation(); onRemoveShot(); }} className="p-1 text-red-400 hover:text-red-200 hover:bg-red-500/50 rounded-full"><TrashIcon /></button>}
                    <svg className={`w-6 h-6 transform transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </button>
            {isOpen && (
                <div className="p-4 space-y-4">
                     <div className="flex items-end gap-4">
                        <div className="flex-grow">
                            <label className="block text-sm font-medium text-gray-400 mb-1">Mô tả Cảnh</label>
                            <textarea
                                value={shot.prompt.prose_scene}
                                onChange={(e) => handlePromptChange('prose_scene', e.target.value)}
                                rows={3}
                                className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                                placeholder="VD: Một cô gái trẻ ngồi ở một quán cà phê tối giản, sản phẩm đặt trên bàn cạnh laptop của cô."
                            />
                        </div>
                         <div className="flex-shrink-0 w-24">
                             <label className="block text-sm font-medium text-gray-400 mb-1">Thời lượng (s)</label>
                             <input
                                 type="number"
                                 value={shot.seconds}
                                 onChange={(e) => handleFieldChange('seconds', parseInt(e.target.value, 10) || 0)}
                                 className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                                 min="1"
                                 max="60"
                             />
                         </div>
                     </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <SelectWithCustom
                            label="Cỡ Cảnh"
                            options={CINEMATOGRAPHY_OPTIONS.camera_shot}
                            value={shot.prompt.cinematography.camera_shot}
                            onChange={value => handleCinematographyChange('camera_shot', value)}
                        />
                        <SelectWithCustom
                           label="Góc quay"
                           options={CINEMATOGRAPHY_OPTIONS.angle}
                           value={shot.prompt.cinematography.angle}
                           onChange={value => handleCinematographyChange('angle', value)}
                        />
                        <div>
                           <label className="block text-sm font-medium text-gray-400 mb-1">Độ sâu Trường ảnh</label>
                           <select value={shot.prompt.cinematography.depth_of_field} onChange={e => handleCinematographyChange('depth_of_field', e.target.value)} className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none">
                               <option value="nông">Nông</option>
                               <option value="trung bình">Trung bình</option>
                               <option value="sâu">Sâu</option>
                           </select>
                        </div>
                        <SelectWithCustom
                           label="Chuyển động"
                           options={CINEMATOGRAPHY_OPTIONS.motion}
                           value={shot.prompt.cinematography.motion}
                           onChange={value => handleCinematographyChange('motion', value)}
                        />
                     </div>
                </div>
            )}
        </div>
    );
};