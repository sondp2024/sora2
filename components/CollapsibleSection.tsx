import React, { useState } from 'react';

interface CollapsibleSectionProps {
    title: string;
    children: React.ReactNode;
    defaultOpen?: boolean;
}

export const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({ title, children, defaultOpen = false }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <div className="bg-gray-700/50 rounded-lg border border-gray-600 overflow-hidden mb-4">
            <button onClick={() => setIsOpen(!isOpen)} className="w-full text-left p-3 bg-gray-700 hover:bg-gray-600 flex justify-between items-center">
                <h3 className="font-bold text-md text-gray-200">{title}</h3>
                <svg className={`w-5 h-5 transform transition-transform text-gray-400 ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {isOpen && (
                <div className="p-2">
                    {children}
                </div>
            )}
        </div>
    );
};