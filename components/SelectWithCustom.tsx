import React, { useState, useEffect } from 'react';

interface SelectWithCustomProps {
    label: string;
    options: string[];
    value: string;
    onChange: (value: string) => void;
}

const CUSTOM_OPTION_VALUE = 'custom';

export const SelectWithCustom: React.FC<SelectWithCustomProps> = ({ label, options, value, onChange }) => {
    const isCustom = !options.includes(value);
    const [selectValue, setSelectValue] = useState(isCustom ? CUSTOM_OPTION_VALUE : value);

    useEffect(() => {
        const isValueCustom = !options.includes(value);
        setSelectValue(isValueCustom ? CUSTOM_OPTION_VALUE : value);
    }, [value, options]);

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newValue = e.target.value;
        setSelectValue(newValue);
        if (newValue !== CUSTOM_OPTION_VALUE) {
            onChange(newValue);
        } else {
            onChange('');
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        onChange(e.target.value);
    };

    return (
        <div>
            <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
            <select
                value={selectValue}
                onChange={handleSelectChange}
                className="w-full bg-gray-700 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
            >
                {options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                ))}
                <option value={CUSTOM_OPTION_VALUE}>Khác...</option>
            </select>
            {selectValue === CUSTOM_OPTION_VALUE && (
                <input
                    type="text"
                    value={value}
                    onChange={handleInputChange}
                    placeholder="Nhập giá trị tùy chỉnh"
                    className="mt-2 w-full bg-gray-900 text-white rounded-md border border-gray-600 px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
            )}
        </div>
    );
};
