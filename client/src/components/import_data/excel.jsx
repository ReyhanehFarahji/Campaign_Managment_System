/**
 * @fileoverview کامپوننت آپلود فایل Excel دانشجویان
 * @module components/import_data/ExcelUploader
 * @requires react
 * @requires axios
 * @requires ./ExcelUploader.css
 * 
 * @description
 * این کامپوننت امکان انتخاب و آپلود فایل‌های Excel (با پسوند xls/xlsx)
 * را برای وارد کردن اطلاعات دانشجویان به سیستم فراهم می‌کند.
 * 
 * ویژگی‌ها:
 * - اعتبارسنجی نوع فایل (فقط Excel)
 * - نمایش نام و حجم فایل انتخاب شده
 * - نمایش اسپینر هنگام آپلود
 * - پیام‌های وضعیت رنگی (موفقیت سبز / خطا قرمز)
 * - غیرفعال‌سازی دکمه‌ها حین آپلود
 */

import React, { useState, useRef } from 'react';
import axios from 'axios';
import './ExcelUploader.css';

/**
 * @typedef {Object} UploadState
 * @description وضعیت‌های مختلف کامپوننت آپلود
 * @property {File|null} file - فایل انتخاب شده توسط کاربر
 * @property {string} message - پیام وضعیت جاری
 * @property {boolean} uploading - آیا در حال آپلود هستیم؟
 */

/**
 * کامپوننت آپلود فایل Excel
 * @component
 * @returns {JSX.Element}
 * 
 * @example
 * // استفاده در صفحه ایجاد کمپین
 * <ExcelUploader />
 */
function ExcelUploader() {
  /**
   * فایل انتخاب شده توسط کاربر
   * null: هنوز فایلی انتخاب نشده است
   */
  const [selectedFile, setSelectedFile] = useState(null);
  
  /**
   * پیام وضعیت برای نمایش به کاربر
   * می‌تواند پیام موفقیت، خطا یا در حال پردازش باشد
   */
  const [message, setMessage] = useState('');
  
  /**
   * وضعیت آپلود فایل
   * true: در حال ارسال به سرور | false: آماده یا تمام شده
   */
  const [isUploading, setIsUploading] = useState(false);
  
  /**
   * رفرنس به المان input فایل (hidden)
   * برای کلیک برنامه‌نویسی روی دکمه انتخاب فایل استفاده می‌شود
   */
  const fileInputRef = useRef(null);

  /**
   * مدیریت انتخاب فایل توسط کاربر
   * @function handleFileChange
   * @param {React.ChangeEvent<HTMLInputElement>} event - رویداد تغییر input فایل
   * @returns {void}
   * @description فایل انتخاب شده را اعتبارسنجی می‌کند (فقط Excel مجاز است)
   */
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      // بررسی پسوند فایل (فقط xls و xlsx)
      if (file.name.match(/\.(xls|xlsx)$/i)) {
        setSelectedFile(file);
        setMessage(`فایل انتخاب شده: ${file.name}`);
      } else {
        setMessage('خطا: لطفاً فقط فایل‌های اکسل (xls, xlsx) را انتخاب کنید.');
        setSelectedFile(null);
        event.target.value = null; // پاک کردن input
      }
    }
  };

  /**
   * آپلود فایل انتخاب شده به سرور
   * @function handleUpload
   * @async
   * @returns {Promise<void>}
   * @description فایل را به صورت FormData به API ارسال می‌کند و نتیجه را نمایش می‌دهد
   */
  const handleUpload = async () => {
    // بررسی انتخاب فایل
    if (!selectedFile) {
      setMessage('هیچ فایلی برای آپلود انتخاب نشده است.');
      return;
    }

    // فعال کردن حالت آپلود
    setIsUploading(true);
    setMessage('در حال آپلود و پردازش...');

    // ساخت FormData برای ارسال فایل
    const formData = new FormData();
    formData.append('excelFile', selectedFile);

    try {
      // ارسال درخواست POST به سرور
      const response = await axios.post('http://localhost:3001/api/upload-excel', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data && response.data.message) {
        // نمایش پیام موفقیت
        setMessage("✅ درحال ذخیره سازی");
        // بازنشانی پس از ۶ ثانیه
        setTimeout(() => {
          setSelectedFile(null);
          setMessage('');
          setIsUploading(false);
          if (fileInputRef.current) fileInputRef.current.value = null;
        }, 6000);
      } else {
        // پاسخ نامشخص از سرور
        setMessage('⚠️ پاسخ نامشخص از سرور دریافت شد.');
        setTimeout(() => {
          setIsUploading(false);
          setSelectedFile(null);
          setMessage('');
          if (fileInputRef.current) fileInputRef.current.value = null;
        }, 4000);
      }
    } catch (error) {
      // مدیریت خطاهای ارتباط با سرور
      console.error('خطا در آپلود:', error);
      let errorMessage = '❌ خطا در پردازش فایل.';
      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = `❌ خطا: ${error.response.data.message}`;
      } else if (error.message) {
        errorMessage = `❌ خطا: ${error.message}`;
      }
      setMessage(errorMessage);
      setTimeout(() => {
        setIsUploading(false);
        setSelectedFile(null);
        setMessage('');
        if (fileInputRef.current) fileInputRef.current.value = null;
      }, 6000);
    }
  };

  /**
   * کلیک برنامه‌نویسی روی دکمه انتخاب فایل
   * @function handleChooseFileClick
   * @returns {void}
   * @description input فایل مخفی است، با این تابع پنجره انتخاب فایل باز می‌شود
   */
  const handleChooseFileClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="excel-uploader-container">
      <h2>بارگذاری فایل اکسل</h2>
      
      {/* ناحیه انتخاب فایل */}
      <div className="upload-area">
        {/* input فایل مخفی - فقط با کلیک روی دکمه فعال می‌شود */}
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept=".xls, .xlsx"
          style={{ display: 'none' }}
          disabled={isUploading}
        />
        
        {/* دکمه انتخاب فایل - متن آن بر اساس وضعیت تغییر می‌کند */}
        <button onClick={handleChooseFileClick} className="choose-file-button" disabled={isUploading}>
          {!selectedFile ? 'یک فایل اکسل انتخاب کنید' : 'تغییر فایل'}
        </button>
        
        {/* نمایش اطلاعات فایل انتخاب شده */}
        {selectedFile && (
          <div className="file-info">
            <p className="file-name"><strong>فایل:</strong> {selectedFile.name}</p>
            <p className="file-size"><strong>حجم:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
        )}
      </div>

      {/* دکمه آپلود - فقط وقتی فایل انتخاب شده و در حال آپلود نیستیم */}
      {selectedFile && !isUploading && (
        <button onClick={handleUpload} className="upload-button">
          آپلود و ذخیره در پایگاه داده
        </button>
      )}

      {/* نمایشگر وضعیت آپلود - اسپینر چرخان */}
      {isUploading && (
        <div className="uploading-indicator">
          <div className="spinner"></div>
          <p>{message}</p>
        </div>
      )}

      {/* پیام وضعیت نهایی - فقط وقتی آپلود تمام شده */}
      {message && !isUploading && (
        <p className={`status-message ${message.startsWith('✅') ? 'success' : 'error'}`}>
          {message}
        </p>
      )}
    </div>
  );
}

/**
 * اکسپورت کامپوننت آپلود فایل
 * @exports ExcelUploader
 * @default
 */
export default ExcelUploader;