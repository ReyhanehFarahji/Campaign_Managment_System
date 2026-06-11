/**
 * @fileoverview دریافت لیست تمام کمپین‌ها با تنظیمات زمان‌بندی کامل
 * @module routes/schedule_setting
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول دریافت لیست کامل کمپین‌ها به همراه
 * تمام تنظیمات زمان‌بندی (ماه‌ها و روزهای انتخاب شده) است.
 * برخلاف getallcampain که یک کمپین را برمی‌گرداند،
 * این ماژول همه کمپین‌ها را با جزئیات کامل برمی‌گرداند.
 */

const express = require('express');
/** @type {express.Router} */
const schedule_setting = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} ScheduleSettings
 * @description تنظیمات زمان‌بندی کمپین
 * @property {number[]} monthNumber - آرایه روزهای انتخاب شده برای هر ماه
 * @example
 * {
 *   "1": [1, 15],        // فروردین: روزهای ۱ و ۱۵
 *   "2": [5, 10, 20],   // اردیبهشت: روزهای ۵، ۱۰ و ۲۰
 *   "6": [30]            // شهریور: روز ۳۰
 * }
 */

/**
 * @typedef {Object} CampaignWithSchedule
 * @description اطلاعات کامل کمپین با زمان‌بندی
 * @property {string} campaign_id - شناسه یکتای کمپین
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام تبلیغاتی
 * @property {string} date - تاریخ ایجاد
 * @property {string} repeatt - الگوی تکرار
 * @property {string} status - وضعیت (active/inactive)
 * @property {string|null} last_sent_jalali - آخرین تاریخ ارسال شمسی
 * @property {string} [filter_mo] - فیلتر مرکز
 * @property {string} [filter_level] - فیلتر سطح
 * @property {string} [filter_j] - فیلتر جنسیت
 * @property {string} [filter_age] - فیلتر سن
 * @property {string} [filter_SemesterTitle] - فیلتر ترم
 * @property {ScheduleSettings} scheduleSettings - تنظیمات زمان‌بندی
 */

/**
 * @typedef {Object} CampaignListResponse
 * @description پاسخ لیست کمپین‌ها
 * @type {CampaignWithSchedule[]}
 */

/**
 * دریافت لیست تمام کمپین‌ها با تنظیمات زمان‌بندی کامل
 * @name GET /api/campaigns
 * @function
 * @async
 * @memberof module:routes/schedule_setting
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} آرایه‌ای از کمپین‌ها با تنظیمات زمان‌بندی
 * 
 * @example response (200) - موفق
 * [
 *   {
 *     "campaign_id": "550e8400-e29b-41d4-a716-446655440000",
 *     "title": "کمپین نوروزی",
 *     "msg": "سال نو مبارک! 🎉",
 *     "date": "2024-03-15",
 *     "repeatt": "custom",
 *     "status": "active",
 *     "last_sent_jalali": "1403/01/01",
 *     "filter_mo": "مرکز تهران",
 *     "filter_level": "پیشرفته",
 *     "filter_j": "عدم انتخاب",
 *     "filter_age": "بزرگسال",
 *     "filter_SemesterTitle": "ترم بهار",
 *     "scheduleSettings": {
 *       "1": [1, 2, 3, 4],
 *       "2": [15, 30],
 *       "12": [25, 26, 27, 28, 29]
 *     }
 *   },
 *   {
 *     "campaign_id": "660e8400-e29b-41d4-a716-446655440111",
 *     "title": "کمپین تابستانی",
 *     "msg": "تخفیف ویژه تابستان!",
 *     "date": "2024-06-01",
 *     "repeatt": "monthly",
 *     "status": "inactive",
 *     "last_sent_jalali": null,
 *     "scheduleSettings": {
 *       "4": [1, 15],
 *       "5": [1, 15],
 *       "6": [1, 15]
 *     }
 *   }
 * ]
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "Failed to fetch campaigns",
 *   "error": "Database connection error"
 * }
 * 
 * @see {@link module:routes/getallcampain|دریافت یک کمپین با جزئیات}
 * @see {@link module:routes/save_campain|ذخیره کمپین جدید}
 */
schedule_setting.get('/campaigns', async (req, res) => {
    try {
        /**
         * مرحله ۱: دریافت همه کمپین‌ها از دیتابیس
         */
        const [campaigns] = await db.query('SELECT * FROM campains');
        
        console.log(`📊 ${campaigns.length} کمپین یافت شد. دریافت تنظیمات زمان‌بندی...`);
        
        /**
         * مرحله ۲: اضافه کردن scheduleSettings به هر کمپین
         * برای هر کمپین، ماه‌ها و روزهای زمان‌بندی دریافت می‌شود
         */
        for (const campaign of campaigns) {
            /**
             * دریافت ماه‌های تعیین شده برای این کمپین
             */
            const [months] = await db.query(
                'SELECT id, month_number FROM campaign_months WHERE campaign_id = ?',
                [campaign.campaign_id]
            );
            
            /**
             * ساخت آبجکت زمان‌بندی
             * @type {ScheduleSettings}
             */
            const scheduleSettings = {};
            
            /**
             * دریافت روزهای هر ماه
             * برای هر ماه، روزهای تعیین شده از دیتابیس خوانده می‌شود
             */
            for (const month of months) {
                /**
                 * دریافت روزهای این ماه
                 */
                const [days] = await db.query(
                    'SELECT day_number FROM campaign_days WHERE month_id = ? ORDER BY day_number',
                    [month.id]
                );
                
                // ذخیره آرایه روزها با کلید شماره ماه
                scheduleSettings[month.month_number] = days.map(d => d.day_number);
            }
            
            /**
             * اضافه کردن تنظیمات زمان‌بندی به آبجکت کمپین
             */
            campaign.scheduleSettings = scheduleSettings;
            
            // لاگ تعداد ماه‌های تنظیم شده
            const monthsCount = Object.keys(scheduleSettings).length;
            if (monthsCount > 0) {
                console.log(`  ✅ کمپین "${campaign.title}": ${monthsCount} ماه زمان‌بندی شده`);
            } else {
                console.log(`  ⚠️ کمپین "${campaign.title}": بدون زمان‌بندی`);
            }
        }
        
        /**
         * ارسال پاسخ موفق با لیست کامل کمپین‌ها
         * @type {CampaignListResponse}
         */
        res.status(200).json(campaigns);
        
    } catch (error) {
        // لاگ خطا برای دیباگ
        console.error('❌ Error fetching campaigns:', error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            message: 'Failed to fetch campaigns', 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports schedule_setting
 * @type {express.Router}
 * 
 * @see {@link module:routes/getallcampain|دریافت یک کمپین}
 * @see {@link module:routes/save_campain|ذخیره کمپین}
 * @see {@link module:routes/update_cmpn|ویرایش کمپین}
 */
module.exports = schedule_setting;