/**
 * @fileoverview انتخاب‌گر تکرار سفارشی برای زمان‌بندی کمپین
 * @module components/import_data/CustomRepeatSelector
 * @requires react
 * @requires ./DaySelector
 * @requires ./scheduler.css
 * 
 * @description
 * این کامپوننت امکان انتخاب دقیق روزهای ارسال پیامک را برای هر ماه فراهم می‌کند.
 * 
 * امکانات:
 * - انتخاب/لغو انتخاب ماه‌های سال با دکمه‌های رنگی
 * - انتخاب تکی روزها با کلیک
 * - انتخاب همه روزهای یک ماه با یک کلیک
 * - انتخاب با فاصله (مثلاً هر ۳ روز یکبار)
 * - پاک کردن سریع انتخاب‌های یک ماه
 * - نمایش خلاصه انتخاب‌ها در انتها
 * - ارسال خودکار تغییرات به کامپوننت والد
 */

import React, { useState, useEffect, useCallback } from "react";
import DaySelector from "./DaySelector";
import './scheduler.css';

/**
 * تعداد روزهای هر ماه شمسی (۶ ماه اول ۳۱ روز، ۵ ماه ۳۰ روز، اسفند ۲۹ روز)
 * @constant {Object.<number, number>}
 */
const monthDays = {
  1: 31, 2: 31, 3: 31, 4: 31, 5: 31, 6: 31,
  7: 31, 8: 30, 9: 30, 10: 30, 11: 30, 12: 29
};

/**
 * نام ماه‌های شمسی به ترتیب
 * @constant {Object.<number, string>}
 */
const months = {
  1: "فروردین", 2: "اردیبهشت", 3: "خرداد",
  4: "تیر", 5: "مرداد", 6: "شهریور",
  7: "مهر", 8: "آبان", 9: "آذر",
  10: "دی", 11: "بهمن", 12: "اسفند"
};

/**
 * @typedef {Object} CustomRepeatSelectorProps
 * @description پراپ‌های ورودی کامپوننت
 * @property {Function} onSettingsChange - تابع بازگشتی با تنظیمات نهایی (ماه‌ها و روزهای انتخاب شده)
 * @property {Object} initialSettings - تنظیمات اولیه از سرور (مثال: { 1: [1, 15], 2: [10, 20] })
 */

/**
 * @typedef {Object} SelectedDaysByMonth
 * @description ساختار نگاشت ماه‌ها به روزهای انتخاب شده
 * @example { "1": [1, 15, 30], "2": [5, 10, 20] }
 */

/**
 * جعبه خلاصه انتخاب‌ها
 * @component
 * @param {Object} props - پراپ‌ها
 * @param {SelectedDaysByMonth} props.selectedDaysByMonth - روزهای انتخاب شده به تفکیک ماه
 * @returns {JSX.Element|null} جعبه خلاصه یا null (در صورت نبود انتخاب)
 * @description فقط ماه‌هایی را نمایش می‌دهد که حداقل یک روز انتخاب شده داشته باشند
 */
const SummaryBox = ({ selectedDaysByMonth }) => {
  // فیلتر ماه‌هایی که روز انتخاب شده دارند
  const selectedMonths = Object.keys(selectedDaysByMonth).filter(
    (m) => selectedDaysByMonth[m].length > 0
  );

  // اگر هیچ ماهی انتخاب نشده، چیزی نمایش نده
  if (selectedMonths.length === 0) {
    return null;
  }

  return (
    <div className="summary-box">
      <h4>خلاصه انتخاب‌ها:</h4>
      {selectedMonths.map((m) => (
        <div key={m} className="summary-item">
          <strong>{months[m]}:</strong>
          {/* نمایش ۳ روز اول + "..." در صورت بیشتر بودن */}
          {selectedDaysByMonth[m].slice(0, 3).join(", ")}
          {selectedDaysByMonth[m].length > 3 && " ..."}
          (تعداد کل: {selectedDaysByMonth[m].length})
        </div>
      ))}
    </div>
  );
};

/**
 * انتخاب‌گر تکرار سفارشی برای زمان‌بندی
 * @component
 * @param {CustomRepeatSelectorProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * ساختار کامپوننت:
 * ۱. دکمه‌های ۱۲ ماه برای انتخاب/لغو انتخاب
 * ۲. پنل تنظیمات هر ماه انتخاب شده با ابزارهای سریع
 * ۳. DaySelector برای انتخاب تکی روزها
 * ۴. SummaryBox برای نمایش خلاصه
 * 
 * @example
 * <CustomRepeatSelector 
 *   onSettingsChange={(settings) => setScheduleSettings(settings)}
 *   initialSettings={{ 1: [1, 15], 2: [10, 20] }}
 * />
 */
export default function CustomRepeatSelector({ onSettingsChange, initialSettings }) {
  /**
   * روزهای انتخاب شده برای هر ماه
   * ساختار: { 1: [1, 15, 30], 2: [5, 10], ... }
   * مقدار اولیه از initialSettings گرفته می‌شود
   */
  const [selectedDaysByMonth, setSelectedDaysByMonth] = useState(() => {
    const initial = {};
    // مقداردهی اولیه همه ماه‌ها با آرایه خالی
    Object.keys(months).forEach(m => {
      initial[m] = [];
    });
    
    // اگر تنظیمات اولیه وجود داشت، جایگذاری کن
    if (initialSettings && typeof initialSettings === 'object') {
      Object.keys(initialSettings).forEach(month => {
        if (initial.hasOwnProperty(month) && Array.isArray(initialSettings[month])) {
          initial[month] = [...initialSettings[month]];
        }
      });
    }
    
    return initial;
  });
  
  /**
   * لیست ماه‌هایی که باز هستند (برای نمایش پنل تنظیمات)
   * @type {string[]}
   */
  const [selectedMonths, setSelectedMonths] = useState([]);
  
  /**
   * مقدار فاصله برای انتخاب بازه‌ای (مثلاً ۳ = هر ۳ روز یکبار)
   * @type {string}
   */
  const [intervalInput, setIntervalInput] = useState("");

  /**
   * به‌روزرسانی خودکار لیست ماه‌های انتخاب شده
   * هر بار که selectedDaysByMonth تغییر کند، ماه‌هایی که روز دارند استخراج می‌شوند
   */
  useEffect(() => {
    const monthsWithSelections = Object.keys(selectedDaysByMonth).filter(
      month => selectedDaysByMonth[month].length > 0
    );
    setSelectedMonths(monthsWithSelections);
  }, [selectedDaysByMonth]);

  /**
   * ارسال خودکار تغییرات به کامپوننت والد
   * فقط ماه‌هایی که روز انتخاب شده دارند ارسال می‌شوند
   */
  useEffect(() => {
    if (onSettingsChange) {
      const finalSelection = {};
      Object.entries(selectedDaysByMonth).forEach(([month, days]) => {
        if (days.length > 0) {
          finalSelection[month] = [...days];
        }
      });
      
      console.log("📤 ارسال خودکار scheduleSettings:", finalSelection);
      onSettingsChange(finalSelection);
    }
  }, [selectedDaysByMonth, onSettingsChange]);

  /**
   * تغییر وضعیت باز/بسته بودن پنل یک ماه
   * @function toggleMonth
   * @param {string} month - شماره ماه (رشته‌ای)
   * @returns {void}
   * @description کلیک روی دکمه ماه، پنل تنظیمات آن را باز/بسته می‌کند
   */
  const toggleMonth = useCallback((month) => {
    setSelectedMonths((prev) => {
      if (prev.includes(month)) {
        // اگر باز بود، ببند
        return prev.filter((m) => m !== month);
      } else {
        // اگر بسته بود، باز کن
        return [...prev, month];
      }
    });
  }, []);

  /**
   * مدیریت تغییر روزهای انتخاب شده یک ماه
   * @function handleDayChange
   * @param {string} month - شماره ماه
   * @param {number[]} days - آرایه جدید روزها
   * @returns {void}
   * @description روزهای جدید را جایگزین قبلی‌ها کرده و مرتب‌سازی می‌کند
   */
  const handleDayChange = useCallback((month, days) => {
    setSelectedDaysByMonth((prev) => ({
      ...prev,
      [month]: [...days].sort((a, b) => a - b)
    }));
  }, []);

  /**
   * انتخاب همه روزهای یک ماه
   * @function handleSelectAll
   * @param {string} month - شماره ماه
   * @returns {void}
   */
  const handleSelectAll = useCallback((month) => {
    const allDays = Array.from({ length: monthDays[month] }, (_, i) => i + 1);
    setSelectedDaysByMonth((prev) => ({ ...prev, [month]: allDays }));
  }, []);

  /**
   * انتخاب روزها با فاصله مشخص (مثلاً هر ۳ روز)
   * @function handleSelectByInterval
   * @param {string} month - شماره ماه
   * @returns {void}
   * @description از مقدار intervalInput برای تعیین فاصله استفاده می‌کند
   */
  const handleSelectByInterval = useCallback((month) => {
    const step = parseInt(intervalInput);
    const daysInMonth = monthDays[month];
    if (!step || step <= 0) return; // اعتبارسنجی فاصله

    const selected = [];
    for (let i = 1; i <= daysInMonth; i += step) {
      selected.push(i);
    }

    setSelectedDaysByMonth((prev) => ({
      ...prev,
      [month]: selected,
    }));
  }, [intervalInput]);

  /**
   * پاک کردن تمام انتخاب‌های یک ماه
   * @function handleClearMonth
   * @param {string} month - شماره ماه
   * @returns {void}
   */
  const handleClearMonth = useCallback((month) => {
    setSelectedDaysByMonth((prev) => ({
      ...prev,
      [month]: []
    }));
  }, []);

  return (
    <div className="month-selector-container">
      {/* 
       * دکمه‌های ۱۲ ماه شمسی
       * ماه‌های انتخاب شده با استایل "month-button-selected" نمایش داده می‌شوند
       * تعداد روزهای انتخاب شده در پرانتز کنار نام ماه نشان داده می‌شود
       */}
      <div className="month-buttons-container">
        {Object.keys(months).map((m) => (
          <button
            key={m}
            className={
              selectedMonths.includes(m)
                ? "month-button-selected"
                : "month-button"
            }
            onClick={() => toggleMonth(m)}
          >
            {months[m]}
            {/* نمایش تعداد روزهای انتخاب شده (در صورت وجود) */}
            {selectedDaysByMonth[m]?.length > 0 && (
              <span className="selected-count"> ({selectedDaysByMonth[m].length})</span>
            )}
          </button>
        ))}
      </div>

      {/* 
       * پنل تنظیمات برای هر ماه انتخاب شده
       * شامل ابزارهای سریع و DaySelector
       */}
      {selectedMonths.map((m) => (
        <div key={m} className="month-config-card">
          {/* هدر پنل با نام ماه */}
          <div className="month-config-header">
            ماه <strong>{months[m]}</strong>
          </div>

          {/* ابزارهای انتخاب سریع */}
          <div className="quick-select-container">
            {/* انتخاب همه روزهای ماه */}
            <button className="quick-btn" onClick={() => handleSelectAll(m)}>
              ✓ انتخاب همه روزها
            </button>
            
            {/* پاک کردن همه انتخاب‌های این ماه */}
            <button className="clear-btn" onClick={() => handleClearMonth(m)}>
              ✗ پاک کردن انتخاب‌ها
            </button>
            
            {/* انتخاب بازه‌ای با فاصله دلخواه */}
            <div className="interval-input-group">
              <label>فاصله هر چند روز یک‌بار:</label>
              <input
                type="number"
                min="1"
                value={intervalInput}
                onChange={(e) => setIntervalInput(e.target.value)}
                className="interval-input"
                placeholder="مثلاً 2"
              />
              <button className="apply-btn" onClick={() => handleSelectByInterval(m)}>
                اعمال
              </button>
            </div>
          </div>

          {/* گرید انتخاب تکی روزها */}
          <DaySelector
            daysInMonth={monthDays[m]}
            selectedDays={selectedDaysByMonth[m] || []}
            onChange={(days) => handleDayChange(m, days)}
          />
        </div>
      ))}

      {/* جعبه خلاصه انتخاب‌ها - فقط در صورت وجود انتخاب نمایش داده می‌شود */}
      <SummaryBox selectedDaysByMonth={selectedDaysByMonth} />
    </div>
  );
}