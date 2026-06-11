/**
 * @fileoverview صفحه مدیریت کمپین‌ها - نمایش لیست و حذف
 * @module components/message_manager/Body
 * @requires react
 * @requires ./messages
 * @requires ../../style/mainstyle.css
 * @requires ./style.css
 * 
 * @description
 * این کامپوننت لیست تمام کمپین‌های موجود در سیستم را نمایش می‌دهد.
 * هر کمپین در یک کارت (MessageBox) جداگانه با عنوان و متن پیام نشان داده می‌شود.
 * از طریق deleteCampaign امکان حذف هر کمپین وجود دارد.
 * در صورت نبود کمپین، پیام "هیچ کمپینی برای نمایش وجود ندارد" نمایش داده می‌شود.
 */

import '../style/mainstyle.css';
import './style.css';
import MessageBox from './messages.jsx';

/**
 * @typedef {Object} Campaign
 * @description ساختار داده‌های یک کمپین برای نمایش در لیست
 * @property {string} campaign_id - شناسه یکتای کمپین (به عنوان key و index استفاده می‌شود)
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام تبلیغاتی
 * @property {string} filter_mo - فیلتر مرکز/موسسه
 * @property {string} filter_level - فیلتر سطح/کلاس
 * @property {string} filter_j - فیلتر جنسیت
 * @property {string} filter_age - فیلتر رده سنی
 * @property {string} filter_SemesterTitle - فیلتر ترم تحصیلی
 * @property {string} date - تاریخ ایجاد کمپین
 * @property {string} repeatt - نوع تکرار (none/custom)
 * @property {Object} scheduleSettings - تنظیمات زمان‌بندی (ماه‌ها و روزها)
 */

/**
 * @typedef {Object} MessageBodyProps
 * @description پراپ‌های دریافتی از کامپوننت MessagesPage
 * @property {Campaign[]} campaigns - آرایه کمپین‌های موجود (از والد دریافت می‌شود)
 * @property {Function} deleteCampaign - تابع حذف کمپین (با شناسه کمپین فراخوانی می‌شود)
 */

/**
 * بدنه صفحه مدیریت کمپین‌ها
 * @component
 * @param {MessageBodyProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * ساختار صفحه:
 * ۱. عنوان "مدیریت کمپین ها"
 * ۲. لیست کارت‌های کمپین (MessageBox) با قابلیت حذف و ویرایش
 * ۳. پیام جایگزین در صورت خالی بودن لیست
 * 
 * @example
 * <Body 
 *   campaigns={campaignList} 
 *   deleteCampaign={handleDelete} 
 * />
 */
export default function Body({ campaigns, deleteCampaign }) {
    return (
        <div className="mainbody">
            <div className="body">
                <div className="topp">
                    {/* عنوان صفحه */}
                    <p>مدیریت کمپین ها:</p>
                    <br />
                    
                    {/* 
                     * ناحیه نمایش کارت‌های کمپین
                     * اگر campaigns خالی باشد، پیام "هیچ کمپینی..." نمایش داده می‌شود
                     */}
                    <div className="messages">
                        {campaigns && campaigns.length > 0 ? (
                            // نگاشت هر کمپین به یک MessageBox
                            campaigns.map((campaign) => (
                                <MessageBox
                                    key={campaign.campaign_id}
                                    title={campaign.title} 
                                    msg={campaign.msg}   
                                    deleteCampaign={deleteCampaign} 
                                    index={campaign.campaign_id} 
                                    filter_mo={campaign.filter_mo}
                                    filter_level={campaign.filter_level}
                                    filter_j={campaign.filter_j}
                                    filter_age={campaign.filter_age}
                                    filter_SemesterTitle={campaign.filter_SemesterTitle}
                                    date={campaign.date}
                                    repeatt={campaign.repeatt}
                                    scheduleSettings={campaign.scheduleSettings}
                                />
                            ))
                        ) : (
                            // پیام نمایشی در صورت نبود هیچ کمپینی
                            <p>هیچ کمپینی برای نمایش وجود ندارد.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}