/**
 * @fileoverview کامپوننت فیلتر دانشجویان برای کمپین
 * @module components/import_data/FilterComponnent
 * @requires react
 * @requires ./importdata.css
 * 
 * @description
 * این کامپوننت پنج فیلتر اصلی برای انتخاب دانشجویان هدف کمپین را فراهم می‌کند:
 * - موقعیت جغرافیایی (مرکز)
 * - نام درس (سطح)
 * - جنسیت
 * - رده سنی
 * - عنوان ترم
 * 
 * با کلیک روی دکمه ذخیره/ویرایش، فیلترهای انتخاب شده به کامپوننت والد ارسال می‌شوند.
 * دارای همگام‌سازی خودکار با initialFilters دریافتی از والد (برای حالت ویرایش).
 */

import React, { useState, useEffect } from 'react'; 
import './importdata.css';

/**
 * @typedef {Object} FiltersData
 * @description ساختار داده‌های فیلتر
 * @property {string} filter_mo - فیلتر موقعیت جغرافیایی/مرکز
 * @property {string} filter_level - فیلتر نام درس/سطح
 * @property {string} filter_j - فیلتر جنسیت
 * @property {string} filter_age - فیلتر رده سنی
 * @property {string} filter_SemesterTitle - فیلتر عنوان ترم
 */

/**
 * @typedef {Object} FilterComponentProps
 * @description پراپ‌های ورودی کامپوننت فیلتر
 * @property {Function} onFilterChange - تابع بازگشتی هنگام ذخیره فیلترها
 * @property {Object} initialFilters - مقادیر اولیه فیلترها (برای ویرایش)
 * @property {boolean} updatePage - آیا در حالت ویرایش هستیم؟ (متن دکمه را تغییر می‌دهد)
 */

/**
 * کامپوننت فیلتر دانشجویان
 * @component
 * @param {FilterComponentProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * شامل ۵ منوی کشویی (select) برای فیلترهای مختلف و یک دکمه ذخیره/ویرایش.
 * در حالت ویرایش (updatePage=true)، مقادیر اولیه از initialFilters بارگذاری می‌شوند.
 * 
 * @example
 * <FilterComponnent 
 *   onFilterChange={handleFilterChange}
 *   initialFilters={{ filter_mo: 'تهران', filter_level: 'عدم انتخاب', ... }}
 *   updatePage={false}
 * />
 */
export default function FilterComponnent({ onFilterChange, initialFilters, updatePage }) {
    /**
     * گزینه‌های فیلتر موقعیت جغرافیایی
     * @constant {string[]}
     */
    const filter_mo = [
        'عدم انتخاب',
        'مشهد ', 
        'شیراز', 
        'تهران'
    ];
    
    /**
     * گزینه‌های فیلتر نام درس/سطح
     * @constant {string[]}
     */
    const filter_level = [
        'عدم انتخاب',
        'مقدماتی', 
        'متوسط', 
        'پیشرفته'
    ];
    
    /**
     * گزینه‌های فیلتر جنسیت
     * @constant {string[]}
     */
    const filter_j = ['عدم انتخاب', 'زن', 'مرد'];
    
    /**
     * گزینه‌های فیلتر رده سنی
     * @constant {string[]}
     */
    const filter_age = ['عدم انتخاب', 'نوجوانان', 'جوانان', 'بزرگسالان'];
    
    /**
     * گزینه‌های فیلتر عنوان ترم
     * @constant {string[]}
     */
    const filter_SemesterTitle = [
        'عدم انتخاب',
        'زمستان 1401 ', 
        'تابستان 1401', 
        'زمستان 1402', 
        'تابستان 1402',
        'زمستان 1403', 
        'تابستان 1403', 
        'زمستان 1404', 
        'تابستان1404'
    ];

    /**
     * موقعیت جغرافیایی انتخاب شده
     * @type {string}
     */
    const [selectedLocation, setSelectedLocation] = useState('عدم انتخاب');
    
    /**
     * نام درس انتخاب شده
     * @type {string}
     */
    const [selectedLevel, setSelectedLevel] = useState('عدم انتخاب');
    
    /**
     * جنسیت انتخاب شده
     * @type {string}
     */
    const [selectedGender, setSelectedGender] = useState('عدم انتخاب');
    
    /**
     * رده سنی انتخاب شده
     * @type {string}
     */
    const [selectedAge, setSelectedAge] = useState('عدم انتخاب');
    
    /**
     * عنوان ترم انتخاب شده
     * @type {string}
     */
    const [selectedSemester, setSelectedSemester] = useState('عدم انتخاب');

    /**
     * همگام‌سازی با initialFilters دریافتی از والد
     * هر بار که initialFilters تغییر کند (مثلاً در حالت ویرایش)،
     * مقادیر انتخاب شده به‌روزرسانی می‌شوند
     */
    useEffect(() => {
        console.log("🔄 FilterComponnent - بروزرسانی با:", initialFilters);
        if (initialFilters) {
            setSelectedLocation(initialFilters.filter_mo || 'عدم انتخاب');
            setSelectedLevel(initialFilters.filter_level || 'عدم انتخاب');
            setSelectedGender(initialFilters.filter_j || 'عدم انتخاب');
            setSelectedAge(initialFilters.filter_age || 'عدم انتخاب');
            setSelectedSemester(initialFilters.filter_SemesterTitle || 'عدم انتخاب');
        }
    }, [initialFilters]);

    /**
     * ذخیره فیلترهای انتخاب شده و ارسال به والد
     * @function saveFilters
     * @returns {void}
     */
    const saveFilters = () => {
        const filtersToSend = {
            filter_mo: selectedLocation,
            filter_level: selectedLevel,
            filter_j: selectedGender,
            filter_age: selectedAge,
            filter_SemesterTitle: selectedSemester,
        };
        console.log("📤 ذخیره فیلترها:", filtersToSend);
        onFilterChange(filtersToSend);
    };

    return (
        <div className="filters">
            <h3>فیلترها</h3>
            <hr />
            <div className="box">
                {/* فیلتر موقعیت جغرافیایی */}
                <div className="box2">
                    <div className="circle"></div>
                    <label>موقعیت جغرافیایی</label>
                    <select 
                        value={selectedLocation}
                        onChange={(e) => setSelectedLocation(e.target.value)}
                    >
                        {filter_mo.map((item, index) => (
                            <option value={item} key={index}>{item}</option>
                        ))}
                    </select>
                </div>

                {/* فیلتر نام درس */}
                <div className="box2">
                    <div className="circle"></div>
                    <label>نام درس</label>
                    <select 
                        value={selectedLevel}
                        onChange={(e) => setSelectedLevel(e.target.value)}
                    >
                        {filter_level.map((item, index) => (
                            <option value={item} key={index}>{item}</option>
                        ))}
                    </select>
                </div>

                {/* فیلتر جنسیت */}
                <div className="box2">
                    <div className="circle"></div>
                    <label>جنسیت</label>
                    <select 
                        value={selectedGender}
                        onChange={(e) => setSelectedGender(e.target.value)}
                    >
                        {filter_j.map((item, index) => (
                            <option value={item} key={index}>{item}</option>
                        ))}
                    </select>
                </div>

                {/* فیلتر رده سنی */}
                <div className="box2">
                    <div className="circle"></div>
                    <label>رده سنی</label>
                    <select 
                        value={selectedAge}
                        onChange={(e) => setSelectedAge(e.target.value)}
                    >
                        {filter_age.map((item, index) => (
                            <option value={item} key={index}>{item}</option>
                        ))}
                    </select>
                </div>

                {/* فیلتر عنوان ترم */}
                <div className="box2">
                    <div className="circle"></div>
                    <label>عنوان ترم</label>
                    <select 
                        value={selectedSemester}
                        onChange={(e) => setSelectedSemester(e.target.value)}
                    >
                        {filter_SemesterTitle.map((item, index) => (
                            <option value={item} key={index}>{item}</option>
                        ))}
                    </select>
                </div>

                <br />
                {/* دکمه ذخیره/ویرایش فیلترها */}
                <div className="bum">
                    <button className='mybtn' onClick={saveFilters}>
                        {updatePage ? 'ویرایش فیلترها' : 'ذخیره فیلترها'}
                    </button>
                </div>
            </div>
        </div>
    );
}