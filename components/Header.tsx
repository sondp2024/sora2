import React from 'react';

export const Header: React.FC = () => {
    return (
        <header className="bg-gray-800/50 backdrop-blur-sm sticky top-0 z-20">
            <div className="container mx-auto px-4 py-3">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-white tracking-wider">
                        <span className="text-purple-400">Sora-2-Plus</span> Trình tạo Prompt
                    </h1>
                    <p className="text-sm text-gray-400">Remix Tự động với Khóa Gương mặt & Sản phẩm</p>
                </div>
            </div>
        </header>
    );
};