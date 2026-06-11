/**
 * @fileoverview کارت نمایش کمپین با امکان حذف و ویرایش
 * @module components/message_manager/MessageBox
 * @requires react-router-dom
 * @requires ./style.css
 * @requires ../../img/delete.png
 * @requires ../../img/edit.png
 * 
 * @description
 * کارت نمایش یک کمپین در لیست مدیریت کمپین‌ها.
 * 
 * امکانات هر کارت:
 * - نمایش عنوان و متن پیام کمپین
 * - دکمه حذف: کمپین را با تأیید کاربر حذف می‌کند
 * - دکمه ویرایش: کاربر را به صفحه ImportData هدایت می‌کند
 *   و تمام اطلاعات کمپین را از طریق location.state ارسال می‌کند
 */

import { Link } from 'react-router-dom';
import './style.css';
import deletep from '.././../img/delete.png';
import edit from '.././../img/edit.png';

/**
 * @typedef {Object} MessageBoxProps
 * @description پراپ‌های ورودی کارت کمپین
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام تبلیغاتی
 * @property {Function} deleteCampaign - تابع حذف کمپین (شناسه کمپین را دریافت می‌کند)
 * @property {string} index - شناسه یکتای کمپین (campaign_id)
 * @property {string} date - تاریخ ایجاد کمپین
 * @property {string} repeatt - نوع تکرار (none/custom)
 * @property {Object} scheduleSettings - تنظیمات زمان‌بندی (ماه‌ها و روزها)
 * @property {string} filter_mo - فیلتر مرکز/موسسه
 * @property {string} filter_level - فیلتر سطح/کلاس
 * @property {string} filter_j - فیلتر جنسیت
 * @property {string} filter_age - فیلتر رده سنی
 * @property {string} filter_SemesterTitle - فیلتر ترم تحصیلی
 */

/**
 * کارت کمپین در لیست مدیریت
 * @component
 * @param {MessageBoxProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * ساختار کارت:
 * ۱. content-area: نمایش عنوان (با استایل title) و متن پیام (با استایل msg)
 * ۲. bottom-actions: دو دکمه حذف و ویرایش در پایین کارت
 * 
 * @example
 * <MessageBox 
 *   title="کمپین نوروزی"
 *   msg="سال نو مبارک"
 *   deleteCampaign={handleDelete}
 *   index="uuid-123"
 *   date="2024-01-01"
 *   repeatt="custom"
 *   scheduleSettings={{ 1: [1, 15] }}
 *   filter_mo="مرکز تهران"
 *   filter_level="پیشرفته"
 *   filter_j="عدم انتخاب"
 *   filter_age="بزرگسال"
 *   filter_SemesterTitle="ترم بهار"
 * />
 */
export default function MessageBox({ 
    title, msg, deleteCampaign, index, date, repeatt, scheduleSettings,
    filter_mo, filter_level, 
    filter_j, filter_age, filter_SemesterTitle 
}) {
    
    /**
     * فراخوانی تابع حذف کمپین با شناسه current
     * @function deleteefunction
     * @returns {void}
     * @description تابع deleteCampaign دریافتی از والد را با شناسه کمپین (index) فراخوانی می‌کند
     */
    const deleteefunction = () => {
        deleteCampaign(index);
    };
    
    return (
        <div className="boxmessage">
            {/* 
             * بخش محتوای کارت
             * نمایش عنوان کمپین (درشت) و متن پیام (زیر عنوان)
             */}
            <div className="content-area">
                <p className="title">{title}</p>
                <br />
                <p className="msg">{msg}</p>
            </div>

            {/* 
             * دکمه‌های عملیات در پایین کارت
             * شامل دکمه حذف (قرمز) و دکمه ویرایش (لینک به ImportData)
             */}
            <div className="bottom-actions">
                {/* 
                 * دکمه حذف کمپین
                 * با کلیک، تابع deleteefunction اجرا می‌شود
                 * آیکون سطل زباله + متن "حذف"
                 */}
                <button onClick={deleteefunction}>
                    <div className="delete">
                        <img src={deletep} className='imgg' alt="delete" />
                        <p>حذف</p>
                    </div>
                </button>
            
                {/* 
                 * لینک ویرایش کمپین
                 * کاربر را به صفحه /importdata هدایت می‌کند
                 * تمام اطلاعات کمپین از طریق location.state ارسال می‌شود
                 * تا فرم ویرایش با داده‌های موجود پر شود
                 */}
                <Link 
                    to={'/importdata'}
                    state={{
                        title: title,
                        msg: msg,
                        index: index,
                        date: date,
                        repeatt: repeatt,
                        scheduleSettings: scheduleSettings,
                        filter_mo: filter_mo,
                        filter_level: filter_level,
                        filter_j: filter_j,
                        filter_age: filter_age,
                        filter_SemesterTitle: filter_SemesterTitle
                    }}
                    style={{ textDecoration: 'none', color: 'inherit' }}
                >
                    <div className="update">
                        <img src={edit} className='imgg' alt="edit" />
                        <p>ویرایش</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}