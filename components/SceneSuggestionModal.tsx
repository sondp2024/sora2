import React, { useState } from 'react';
import type { SceneSuggestion } from '../types';
import { CameraIcon } from './icons/CameraIcon';
import { FilmIcon } from './icons/FilmIcon';

interface SceneSuggestionModalProps {
    suggestions: SceneSuggestion[];
    onApply: (selectedScenes: SceneSuggestion[]) => void;
    onClose: () => void;
}

const SuggestionTag: React.FC<{ icon: React.ReactNode; text: string; }> = ({ icon, text }) => (
    <div className="flex items-center gap-1.5 bg-purple-500/20 text-purple-300 text-xs font-medium px-2 py-1 rounded-full">
        {icon}
        <span>{text}</span>
    </div>
);


export const SceneSuggestionModal: React.FC<SceneSuggestionModalProps> = ({ suggestions, onApply, onClose }) => {
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set(suggestions.map((_, i) => i)));

    const handleToggle = (index: number) => {
        const newSelection = new Set(selectedIndices);
        if (newSelection.has(index)) {
            newSelection.delete(index);
        } else {
            newSelection.add(index);
        }
        setSelectedIndices(newSelection);
    };

    const handleApply = () => {
        const selectedScenes = suggestions.filter((_, index) => selectedIndices.has(index));
        onApply(selectedScenes);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4" aria-modal="true" role="dialog">
            <div className="bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all">
                <div className="p-6 border-b border-gray-700">
                    <h2 className="text-2xl font-bold text-purple-400">Storyboard do AI tạo</h2>
                    <p className="text-gray-400 mt-1">Chọn những cảnh bạn muốn sử dụng. Lựa chọn này sẽ thay thế danh sách cảnh hiện tại của bạn.</p>
                </div>
                <div className="p-6 max-h-[60vh] overflow-y-auto">
                    <div className="space-y-3">
                        {suggestions.map((scene, index) => (
                             <label key={index} htmlFor={`scene-${index}`} className="flex items-start gap-4 p-4 bg-gray-700/50 rounded-lg cursor-pointer hover:bg-gray-700 border border-transparent has-[:checked]:border-purple-500 has-[:checked]:bg-purple-900/20 transition-colors">
                                <input
                                    type="checkbox"
                                    id={`scene-${index}`}
                                    checked={selectedIndices.has(index)}
                                    onChange={() => handleToggle(index)}
                                    className="h-5 w-5 rounded mt-1 border-gray-500 bg-gray-800 text-purple-600 focus:ring-purple-500"
                                />
                                <div className="flex-1">
                                    <p className="text-gray-200 mb-2">{scene.prose_scene}</p>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <SuggestionTag icon={<CameraIcon />} text={scene.camera_shot} />
                                        <SuggestionTag icon={<FilmIcon />} text={scene.motion} />
                                    </div>
                                </div>
                            </label>
                        ))}
                    </div>
                </div>
                 <div className="p-6 bg-gray-800/50 border-t border-gray-700 flex justify-end gap-4">
                    <button onClick={onClose} className="px-6 py-2 rounded-md bg-gray-600 hover:bg-gray-500 text-white font-semibold transition-colors">
                        Hủy
                    </button>
                    <button onClick={handleApply} className="px-6 py-2 rounded-md bg-purple-600 hover:bg-purple-700 text-white font-semibold transition-colors disabled:bg-gray-500" disabled={selectedIndices.size === 0}>
                        Áp dụng {selectedIndices.size} Cảnh
                    </button>
                </div>
            </div>
        </div>
    );
};
