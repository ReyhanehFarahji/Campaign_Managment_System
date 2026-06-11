/**
 * @fileoverview صفحه مدیریت پیام‌ها و کمپین‌ها
 * @module components/message_manager/MessagesPage
 * @requires ../menue
 * @requires ./body
 * @requires ../../style/mainstyle.css
 * 
 * @description
 * صفحه مدیریت کمپین‌ها که از مسیر "/messages" در دسترس است.
 * شامل دو بخش اصلی:
 * - بدنه اصلی (Body): نمایش لیست تمام کمپین‌ها با قابلیت حذف و ویرایش
 * - منوی ناوبری (Menue): لینک‌های دسترسی به سایر صفحات و نمایش نام کاربری
 * 
 * فقط کاربران وارد شده می‌توانند این صفحه را مشاهده کنند.
 */

import Menue from "../menue.jsx";
import '../style/mainstyle.css';
import Body from "./body.jsx";

/**
 * @typedef {Object} Campaign
 * @description اطلاعات خلاصه یک کمپین
 * @property {string} campaign_id - شناسه یکتای کمپین
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام تبلیغاتی
 */

/**
 * @typedef {Object} MessagesProps
 * @description پراپ‌های دریافتی از کامپوننت App
 * @property {string} username - نام کاربری فعلی برای نمایش در منو
 * @property {Campaign[]} campain - لیست تمام کمپین‌های موجود (از App دریافت می‌شود)
 * @property {Function} deleteCampaign - تابع حذف کمپین (با شناسه کمپین فراخوانی می‌شود)
 */

/**
 * صفحه مدیریت پیام‌ها و کمپین‌ها
 * @component
 * @param {MessagesProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * چیدمان صفحه:
 * - mycontainer: کانتینر اصلی با چیدمان flex
 * - Body: لیست کارت‌های کمپین با دکمه‌های حذف و ویرایش
 * - Menue: منوی کناری با نام کاربری و لینک‌های ناوبری
 * 
 * @example
 * <Messages 
 *   username="admin"
 *   campain={campaignList}
 *   deleteCampaign={handleDelete}
 * />
 */
export default function Messages({ username, campain, deleteCampaign }) {
    return (
        <>
            <div className="mycontainer"> 
                {/* 
                 * بدنه اصلی صفحه
                 * نمایش لیست کمپین‌ها به صورت کارت
                 * هر کارت دارای دکمه حذف و لینک ویرایش است
                 */}
                <Body campaigns={campain} deleteCampaign={deleteCampaign} />
                
                {/* 
                 * منوی ناوبری کناری
                 * شامل: آیکون کاربر، نام کاربری، لینک‌های صفحه اصلی،
                 * ایجاد کمپین و مدیریت کمپین‌ها
                 */}
                <Menue username={username} />
            </div>
        </>
    )
}