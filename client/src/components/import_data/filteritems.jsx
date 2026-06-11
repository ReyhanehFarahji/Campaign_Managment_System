/**
 * @fileoverview کامپوننت آیتم فیلتر (Dropdown انتخاب)
 * @module components/import_data/FilterItem
 * @requires react
 * @requires ./importdata.css
 * 
 * @description
 * یک منوی کشویی (select) برای انتخاب یک گزینه از لیست فیلترها.
 * مقدار انتخاب شده را با والد همگام‌سازی می‌کند و در صورت عدم انتخاب،
 * گزینه 'عدم انتخاب' را به عنوان پیش‌فرض قرار می‌دهد.
 * مناسب برای فیلترهای: مرکز، سطح، جنسیت، سن و ترم تحصیلی.
 */

import React, { useState, useEffect } from 'react'; 
import './importdata.css';

/**
 * @typedef {Object} FilterItemProps
 * @description پراپ‌های ورودی آیتم فیلتر
 * @property {string} title - عنوان نمایشی فیلتر (مثال: "مرکز", "سطح", "جنسیت")
 * @property {string[]} filterData - آرایه گزینه‌های قابل انتخاب (مثال: ['عدم انتخاب', 'مرکز تهران', 'مرکز شیراز'])
 * @property {Function} onSelect - تابع بازگشتی هنگام انتخاب گزینه جدید
 * @property {string} selectedValue - مقدار انتخاب شده فعلی از کامپوننت والد
 */

/**
 * آیتم فیلتر (Dropdown)
 * @component
 * @param {FilterItemProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * ویژگی‌ها:
 * - نمایش عنوان فیلتر با یک دایره رنگی
 * - همگام‌سازی خودکار با مقدار دریافتی از والد
 * - مقدار پیش‌فرض 'عدم انتخاب' در صورت نبود مقدار معتبر
 * 
 * @example
 * <FilterItem 
 *   title="مرکز"
 *   filterData={['عدم انتخاب', 'مرکز تهران', 'مرکز شیراز']}
 *   onSelect={(value) => handleFilterChange('filter_mo', value)}
 *   selectedValue="مرکز تهران"
 * />
 */
function FilterItem({ title, filterData, onSelect, selectedValue }) { 
    const [selectedOption, setSelectedOption] = useState('');

    // وقتی selectedValue از والد تغییر کرد، state داخلی را آپدیت کن
    useEffect(() => {
        console.log(`🔄 FilterItem "${title}" - مقدار دریافت شده از والد:`, selectedValue);
        
        // اگر مقدار دریافت شده معتبر است، آن را تنظیم کن
        if (selectedValue && selectedValue !== '') {
            setSelectedOption(selectedValue);
        } else {
            // اگر مقدار نامعتبر است، 'عدم انتخاب' را به عنوان پیش‌فرض بگذار
            setSelectedOption('عدم انتخاب');
        }
    }, [selectedValue, title]);

    /**
     * مدیریت تغییر گزینه توسط کاربر
     * @function handleSelectChange
     * @param {React.ChangeEvent<HTMLSelectElement>} event - رویداد تغییر select
     * @returns {void}
     * @description گزینه جدید را در state ذخیره کرده و به والد اطلاع می‌دهد
     */
    const handleSelectChange = (event) => {
        const newValue = event.target.value;
        console.log(`📤 FilterItem "${title}" - مقدار انتخاب شده:`, newValue);
        setSelectedOption(newValue);
        if (onSelect) {
            onSelect(newValue);
        }
    };

    return (
        <div className="box2">
            <div className="circle"></div>
            <label htmlFor={`filter-select-${title}`}>{title}</label>
            <select 
                id={`filter-select-${title}`}
                value={selectedOption}
                onChange={handleSelectChange}
            >
                {filterData.map((item, index) => (
                    <option value={item} key={index}>
                        {item}
                    </option>
                ))}
            </select>
        </div>
    );
}

/**
 * اکسپورت کامپوننت FilterItem
 * @exports FilterItem
 * @default
 */
export default FilterItem;