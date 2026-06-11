/**
 * @fileoverview ذخیره کمپین جدید به همراه تنظیمات زمان‌بندی
 * @module routes/save_campain
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول ذخیره کمپین اصلی و تنظیمات زمان‌بندی آن است.
 * عملیات ذخیره‌سازی به صورت تراکنشی انجام می‌شود تا یکپارچگی داده‌ها حفظ شود.
 * شامل ذخیره در سه جدول: campains، campaign_months و campaign_days
 */

const express = require('express');
/** @type {express.Router} */
const save_campain = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} ScheduleSettings
 * @description تنظیمات زمان‌بندی کمپین
 * @property {number[]} monthNumber - آرایه روزهای انتخاب شده برای هر ماه
 * @example
 * {
 *   "1": [1, 15, 30],    // فروردین: روزهای ۱، ۱۵، ۳۰
 *   "2": [5, 10],        // اردیبهشت: روزهای ۵، ۱۰
 *   "3": [20]            // خرداد: روز ۲۰
 * }
 */

/**
 * @typedef {Object} SaveCampaignRequest
 * @description اطلاعات کامل کمپین برای ذخیره
 * @property {string} campaign_id - شناسه یکتای کمپین (UUID از فرانت‌اند)
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام تبلیغاتی
 * @property {string} date - تاریخ ایجاد کمپین
 * @property {string} repeatt - الگوی تکرار (daily, weekly, monthly, custom)
 * @property {string} [filter_mo] - فیلتر مرکز/موسسه
 * @property {string} [filter_level] - فیلتر سطح/کلاس
 * @property {string} [filter_j] - فیلتر جنسیت
 * @property {string} [filter_age] - فیلتر رده سنی
 * @property {string} [filter_SemesterTitle] - فیلتر ترم تحصیلی
 * @property {ScheduleSettings} [scheduleSettings] - تنظیمات زمان‌بندی (اختیاری)
 */

/**
 * @typedef {Object} SaveCampaignResponse
 * @description پاسخ ذخیره کمپین
 * @property {string} message - پیام وضعیت
 * @property {string} campaign_id - شناسه کمپین ذخیره شده
 */

/**
 * ذخیره کمپین جدید به همراه تنظیمات زمان‌بندی
 * @name POST /api/save-data
 * @function
 * @async
 * @memberof module:routes/save_campain
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {SaveCampaignRequest} req.body - اطلاعات کامل کمپین
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON وضعیت ذخیره‌سازی
 * 
 * @example request
 * // نمونه درخواست
 * {
 *   "campaign_id": "550e8400-e29b-41d4-a716-446655440000",
 *   "title": "کمپین نوروزی",
 *   "msg": "سال نو مبارک! 🎉",
 *   "date": "2024-03-15",
 *   "repeatt": "custom",
 *   "filter_mo": "مرکز تهران",
 *   "filter_level": "پیشرفته",
 *   "filter_j": "عدم انتخاب",
 *   "filter_age": "بزرگسال",
 *   "filter_SemesterTitle": "عدم انتخاب",
 *   "scheduleSettings": {
 *     "1": [1, 2, 3, 4],
 *     "2": [15, 30]
 *   }
 * }
 * 
 * @example response (201) - ذخیره موفق
 * {
 *   "message": "Campaign + schedule saved successfully",
 *   "campaign_id": "550e8400-e29b-41d4-a716-446655440000"
 * }
 * 
 * @example response (400) - عدم وجود شناسه
 * {
 *   "message": "Campaign ID (UUID) is required from frontend."
 * }
 * 
 * @example response (400) - فیلدهای اجباری
 * {
 *   "message": "Title, msg, and date are required."
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "Failed to save data",
 *   "error": "Duplicate entry for key 'PRIMARY'"
 * }
 * 
 * @see {@link module:routes/update_cmpn|ویرایش کمپین}
 * @see {@link module:routes/delete_cmpn|حذف کمپین}
 * @see {@link module:routes/getallcampain|دریافت کمپین}
 */
save_campain.post('/save-data', async (req, res) => {
    /**
     * اطلاعات دریافتی از فرانت‌اند
     * @type {SaveCampaignRequest}
     */
    const {
        campaign_id,
        title, msg, date, repeatt,
        filter_mo, filter_level,
        filter_j, filter_age, filter_SemesterTitle,
        scheduleSettings
    } = req.body;

    // اعتبارسنجی شناسه کمپین (UUID)
    if (!campaign_id) {
        return res.status(400).json({ 
            message: 'Campaign ID (UUID) is required from frontend.' 
        });
    }

    // اعتبارسنجی فیلدهای اجباری
    if (!title || !msg || !date) {
        return res.status(400).json({ 
            message: 'Title, msg, and date are required.' 
        });
    }

    /**
     * دریافت اتصال از استخر
     * @type {mysql.PoolConnection}
     */
    const conn = await db.getConnection();
    
    try {
        // شروع تراکنش برای اطمینان از یکپارچگی داده‌ها
        await conn.beginTransaction();

        /**
         * مرحله ۱: ذخیره اطلاعات اصلی کمپین
         * استفاده از campaign_id دریافتی از فرانت‌اند (UUID)
         *
         */
        const [result] = await conn.query(
            `INSERT INTO campains (
                campaign_id, title, msg, date, repeatt, 
                filter_mo, filter_level, filter_j, filter_age, filter_SemesterTitle
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                campaign_id, title, msg, date, repeatt, 
                filter_mo, filter_level, filter_j, filter_age, filter_SemesterTitle
            ]
        );

        console.log(`✅ کمپین اصلی ذخیره شد: ${campaign_id}`);

        /**
         * مرحله ۲: ذخیره تنظیمات زمان‌بندی (در صورت وجود)
         * بررسی می‌شود که scheduleSettings یک آبجکت غیرخالی باشد
         */
        if (scheduleSettings && 
            typeof scheduleSettings === "object" && 
            Object.keys(scheduleSettings).length > 0) {
            
            console.log(`📅 ذخیره تنظیمات زمان‌بندی برای کمپین: ${campaign_id}`);
            console.log('تنظیمات:', JSON.stringify(scheduleSettings, null, 2));

            /**
             * حلقه روی هر ماه و روزهای آن
             * @param {string} month - شماره ماه (۱ تا ۱۲)
             * @param {number[]} days - آرایه روزهای انتخاب شده
             */
            for (const [month, days] of Object.entries(scheduleSettings)) {
                
                /**
                 * ذخیره ماه در جدول campaign_months
                 */
                const [monthResult] = await conn.query(
                    "INSERT INTO campaign_months (campaign_id, month_number) VALUES (?, ?)",
                    [campaign_id, month]
                );
                
                /**
                 * شناسه خودکار تولید شده برای ماه
                 * @type {number}
                 */
                const monthDbId = monthResult.insertId;
                console.log(`  ✅ ماه ${month} ذخیره شد (ID: ${monthDbId})`);

                /**
                 * ذخیره روزهای مربوط به این ماه
                 * بررسی می‌شود که days یک آرایه معتبر باشد
                 */
                if (days && Array.isArray(days)) {
                    for (const day of days) {
                        /**
                         * ذخیره روز در جدول campaign_days
                         */
                        await conn.query(
                            "INSERT INTO campaign_days (campaign_id, month_id, day_number) VALUES (?, ?, ?)",
                            [campaign_id, monthDbId, day]
                        );
                    }
                    console.log(`     📆 روزهای ماه ${month}: [${days.join(', ')}] ذخیره شد`);
                }
            }
        } else {
            console.log(`⚠️ تنظیمات زمان‌بندی برای کمپین ${campaign_id} ارسال نشده یا خالی است`);
        }

        // تأیید نهایی تراکنش
        await conn.commit();
        console.log(`🎉 کمپین ${campaign_id} با موفقیت ذخیره شد`);

        /**
         * پاسخ موفقیت‌آمیز
         * @type {SaveCampaignResponse}
         */
        res.status(201).json({
            message: "Campaign + schedule saved successfully",
            campaign_id: campaign_id
        });

    } catch (error) {
        // برگشت تمام تغییرات در صورت بروز خطا
        await conn.rollback();
        
        // لاگ‌های تفصیلی برای دیباگ
        console.error("❌ Error saving data:", error);
        console.error("Request body:", JSON.stringify(req.body, null, 2));
        console.error("Database error code:", error.code);
        console.error("Database error message:", error.message);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            message: 'Failed to save data', 
            error: error.message 
        });
    } finally {
        /**
         * آزادسازی اتصال و برگشت به استخر
         * این بخش همیشه اجرا می‌شود
         */
        conn.release();
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports save_campain
 * @type {express.Router}
 * 
 * @see {@link module:routes/update_cmpn|ویرایش کمپین}
 * @see {@link module:routes/delete_cmpn|حذف کمپین}
 * @see {@link module:routes/getallcampain|دریافت کمپین}
 */
module.exports = save_campain;