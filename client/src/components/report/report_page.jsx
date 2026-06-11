/**
 * @fileoverview گزارش دانشجویان مشمول یک کمپین
 * @module components/report/Report
 * @requires react
 * @requires axios
 * @requires ./style.css
 * 
 * @description
 * این کامپوننت لیست دانشجویان مرتبط با یک کمپین خاص را
 * از سرور دریافت کرده و به صورت جدول نمایش می‌دهد.
 * 
 * امکانات:
 * - نمایش تعداد کل دانشجویان مشمول
 * - جدول با ستون‌های: آیدی دانشجو، تاریخ ارسال، انتخاب (checkbox)
 * - نمایش پیام مناسب در صورت نبود دانشجو
 * - دکمه ارسال مجدد پیامک (در صورت نیاز)
 * - نمایش اسپینر هنگام بارگذاری
 */

import { useState, useEffect } from 'react';
import axios from 'axios';
import './style.css';

/**
 * @typedef {Object} Student
 * @description اطلاعات یک دانشجو در گزارش
 * @property {number} StudentRegisterID - شناسه ثبت‌نام دانشجو
 * @property {string} date - تاریخ ارسال پیامک به شمسی (مقدار date از جدول campains)
 */

/**
 * @typedef {Object} ReportProps
 * @description پراپ‌های ورودی کامپوننت گزارش
 * @property {string} campaignId - شناسه یکتای کمپین برای دریافت لیست دانشجویان
 */

/**
 * کامپوننت گزارش کمپین
 * @component
 * @param {ReportProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * وضعیت‌های مختلف کامپوننت:
 * ۱. اگر campaignId نامعتبر باشد: هیچ درخواستی ارسال نمی‌شود
 * ۲. در حال بارگذاری: نمایش "در حال بارگذاری..."
 * ۳. بدون دانشجو: نمایش پیام "هیچ دانشجویی یافت نشد"
 * ۴. با دانشجو: نمایش جدول کامل با checkbox
 * 
 * @example
 * // استفاده در صفحه ویرایش کمپین
 * <Report campaignId="uuid-123" />
 */
export default function Report({ campaignId }) {
    /**
     * لیست دانشجویان دریافت شده از سرور
     * @type {Student[]}
     */
    const [students, setStudents] = useState([]);
    
    /**
     * وضعیت بارگذاری داده‌ها
     * true: در حال دریافت از API | false: دریافت تمام شده
     * @type {boolean}
     */
    const [loading, setLoading] = useState(false);

    /**
     * دریافت لیست دانشجویان مشمول کمپین از سرور
     * @function fetchStudentCampain
     * @async
     * @returns {Promise<void>}
     * @description از API دریافت کرده و در students ذخیره می‌کند. در صورت خطا، آرایه خالی می‌گذارد.
     */
    const fetchStudentCampain = async () => {
        // اگر شناسه کمپین نامعتبر است، درخواست ارسال نکن
        if (!campaignId) return;
        
        setLoading(true);
        try {
            // دریافت لیست دانشجویان با پارامتر campaign_id
            const response = await axios.get('http://localhost:3001/api/get_student_campain', {
                params: { campaign_id: campaignId }
            });
            
            console.log("📥 داده دریافت شده:", response.data);
            setStudents(response.data);
        } catch (error) {
            console.error('Error fetching data:', error);
            setStudents([]); // در صورت خطا، لیست خالی نمایش بده
        } finally {
            setLoading(false);
        }
    };

    /**
     * دریافت داده‌ها هنگام تغییر campaignId
     * هر بار که شناسه کمپین عوض شود (مثلاً در ویرایش)، داده‌ها مجدداً دریافت می‌شوند
     */
    useEffect(() => {
        fetchStudentCampain();
    }, [campaignId]);

    /**
     * نمایش حالت بارگذاری
     * قبل از دریافت پاسخ از سرور، این حالت نمایش داده می‌شود
     */
    if (loading) {
        return (
            <div className="box_report">
                <p>در حال بارگذاری...</p>
            </div>
        );
    }

    return (
        <div className="box_report">
            {/* 
             * نمایش تعداد دانشجویان مشمول کمپین
             * مثال: "افراد شامل این کمپین: ۱۵۰ نفر"
             */}
            <p>افراد شامل این کمپین: {students.length} نفر</p>
            
            {/* 
             * جدول نمایش دانشجویان
             * ستون‌ها: آیدی دانشجو | تاریخ ارسال | انتخاب (checkbox)
             */}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>آیدی دانشجو</th>
                            <th>تاریخ ارسال</th>
                            <th>انتخاب</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.length === 0 ? (
                            // پیام جایگزین در صورت نبود دانشجو
                            <tr>
                                <td colSpan="3" style={{ textAlign: 'center' }}>
                                    هیچ دانشجویی برای این کمپین یافت نشد
                                </td>
                            </tr>
                        ) : (
                            // نگاشت هر دانشجو به یک ردیف جدول
                            students.map((student, index) => (
                                <tr key={index}>
                                    {/* شناسه دانشجو */}
                                    <td>{student.StudentRegisterID}</td>
                                    {/* تاریخ ارسال - اگر null بود خط تیره نشان بده */}
                                    <td>{student.date || '-'}</td>
                                    {/* Checkbox برای انتخاب دانشجو (مثلاً برای ارسال مجدد) */}
                                    <td><input type='checkbox' className='ch' /></td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
            
            {/* 
             * دکمه ارسال مجدد پیامک
             * برای ارسال پیامک به دانشجویان انتخاب شده (checkbox‌ها)
             */}
            <div className="bottom-actionss">
                <button>ارسال دوباره</button>
            </div>
        </div>
    );
}