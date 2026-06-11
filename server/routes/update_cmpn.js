/**
 * @fileoverview ویرایش کمپین و تنظیمات زمان‌بندی آن
 * @module routes/update_cmpn
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول به‌روزرسانی اطلاعات کمپین و بازسازی کامل
 * تنظیمات زمان‌بندی آن است. برای جلوگیری از داده‌های orphans،
 * ابتدا تنظیمات قبلی حذف و سپس تنظیمات جدید درج می‌شود.
 */

const express = require('express');
/** @type {express.Router} */
const update_cmpn = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} ScheduleSettings
 * @description تنظیمات زمان‌بندی کمپین
 * @property {number[]} monthNumber - آرایه روزهای انتخاب شده برای هر ماه
 * @example
 * {
 *   "1": [1, 15, 30],
 *   "2": [5, 10]
 * }
 */

/**
 * @typedef {Object} UpdateCampaignRequest
 * @description اطلاعات کمپین برای ویرایش
 * @property {string} [title] - عنوان جدید کمپین
 * @property {string} [msg] - متن جدید پیام
 * @property {string} [date] - تاریخ جدید
 * @property {string} [repeatt] - الگوی تکرار جدید
 * @property {string} [filter_mo] - فیلتر مرکز
 * @property {string} [filter_level] - فیلتر سطح
 * @property {string} [filter_j] - فیلتر جنسیت
 * @property {string} [filter_age] - فیلتر سن
 * @property {string} [filter_SemesterTitle] - فیلتر ترم
 * @property {ScheduleSettings} [scheduleSettings] - تنظیمات زمان‌بندی جدید
 */

/**
 * @typedef {Object} UpdateCampaignResponse
 * @description پاسخ ویرایش کمپین
 * @property {string} message - پیام وضعیت
 */

/**
 * ویرایش کمپین و تنظیمات زمان‌بندی
 * @name PUT /api/campaigns/:id
 * @function
 * @async
 * @memberof module:routes/update_cmpn
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.params - پارامترهای مسیر
 * @param {string} req.params.id - شناسه یکتای کمپین
 * @param {UpdateCampaignRequest} req.body - اطلاعات جدید کمپین
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON وضعیت ویرایش
 * 
 * @example request
 * // ویرایش کمپین
 * PUT /api/campaigns/550e8400-e29b-41d4-a716-446655440000
 * {
 *   "title": "کمپین نوروزی ویرایش شده",
 *   "msg": "پیام جدید سال نو",
 *   "repeatt": "custom",
 *   "filter_mo": "مرکز تهران",
 *   "filter_level": "مقدماتی",
 *   "scheduleSettings": {
 *     "1": [1, 2, 3, 4, 5],
 *     "2": [10, 20, 30]
 *   }
 * }
 * 
 * @example response (200) - موفق
 * {
 *   "message": "Campaign updated successfully"
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "Failed to update campaign",
 *   "error": "Database connection error"
 * }
 * 
 * @see {@link module:routes/save_campain|ایجاد کمپین جدید}
 * @see {@link module:routes/delete_cmpn|حذف کمپین}
 * @see {@link module:routes/getallcampain|دریافت اطلاعات کمپین}
 */
update_cmpn.put('/campaigns/:id', async (req, res) => {
    /**
     * شناسه کمپین از پارامترهای URL
     * @type {string}
     */
    const campaignId = req.params.id;
    
    /**
     * اطلاعات جدید کمپین از بدنه درخواست
     * @type {UpdateCampaignRequest}
     */
    const {
        title, msg, date, repeatt,
        filter_mo, filter_level, filter_j, filter_age, filter_SemesterTitle,
        scheduleSettings
    } = req.body;

    console.log("📥 آپدیت کمپین:", { 
        campaignId, 
        title,
        filter_mo, 
        filter_level 
    });

    /**
     * دریافت اتصال از استخر
     * @type {mysql.PoolConnection}
     */
    const conn = await db.getConnection();
    
    try {
        // شروع تراکنش
        await conn.beginTransaction();

        /**
         * مرحله ۱: به‌روزرسانی اطلاعات اصلی کمپین
         * فقط فیلدهای ارسال شده آپدیت می‌شوند
         *
         */
        await conn.query(
            `UPDATE campains 
             SET title = ?, msg = ?, date = ?, repeatt = ?,
                 filter_mo = ?, filter_level = ?, filter_j = ?, 
                 filter_age = ?, filter_SemesterTitle = ?
             WHERE campaign_id = ?`,
            [
                title, msg, date, repeatt, 
                filter_mo, filter_level, filter_j, 
                filter_age, filter_SemesterTitle, 
                campaignId
            ]
        );
        
        console.log(`✅ اطلاعات اصلی کمپین ${campaignId} به‌روزرسانی شد`);

        /**
         * مرحله ۲: به‌روزرسانی تنظیمات زمان‌بندی
         * در صورت ارسال scheduleSettings جدید
         */
        if (scheduleSettings && Object.keys(scheduleSettings).length > 0) {
            console.log(`📅 به‌روزرسانی زمان‌بندی کمپین ${campaignId}`);
            console.log('تنظیمات جدید:', JSON.stringify(scheduleSettings, null, 2));
            
            /**
             * حذف تنظیمات قبلی
             * این کار برای جلوگیری از داده‌های orphans و تضمین یکپارچگی انجام می‌شود
             */
            
            // حذف روزهای قبلی
            await conn.query(
                "DELETE FROM campaign_days WHERE campaign_id = ?", 
                [campaignId]
            );
            console.log(`  🗑️ روزهای قبلی حذف شدند`);
            
            // حذف ماه‌های قبلی
            await conn.query(
                "DELETE FROM campaign_months WHERE campaign_id = ?", 
                [campaignId]
            );
            console.log(`  🗑️ ماه‌های قبلی حذف شدند`);

            /**
             * درج تنظیمات جدید
             * حلقه روی هر ماه و روزهای آن
             */
            for (const [month, days] of Object.entries(scheduleSettings)) {
                /**
                 * درج ماه جدید
                 */
                const [monthResult] = await conn.query(
                    "INSERT INTO campaign_months (campaign_id, month_number) VALUES (?, ?)",
                    [campaignId, month]
                );
                
                /**
                 * شناسه خودکار ماه جدید
                 * @type {number}
                 */
                const monthId = monthResult.insertId;
                
                /**
                 * درج روزهای این ماه
                 */
                for (const day of days) {
                    await conn.query(
                        "INSERT INTO campaign_days (campaign_id, month_id, day_number) VALUES (?, ?, ?)",
                        [campaignId, monthId, day]
                    );
                }
                console.log(`  ✅ ماه ${month}: روزهای [${days.join(', ')}] ذخیره شد`);
            }
        } else {
            console.log(`⚠️ بدون تغییر در زمان‌بندی`);
        }

        // تأیید تراکنش
        await conn.commit();
        console.log(`🎉 کمپین ${campaignId} با موفقیت به‌روزرسانی شد`);
        
        /**
         * پاسخ موفقیت‌آمیز
         * @type {UpdateCampaignResponse}
         */
        res.json({ 
            message: "Campaign updated successfully" 
        });

    } catch (error) {
        // برگشت تراکنش در صورت خطا
        await conn.rollback();
        
        // لاگ خطا
        console.error("❌ Error updating campaign:", error);
        
        // پاسخ خطا
        res.status(500).json({ 
            message: "Failed to update campaign", 
            error: error.message 
        });
    } finally {
        /**
         * آزادسازی اتصال
         */
        conn.release();
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports update_cmpn
 * @type {express.Router}
 * 
 * @see {@link module:routes/save_campain|ایجاد کمپین}
 * @see {@link module:routes/delete_cmpn|حذف کمپین}
 * @see {@link module:routes/getallcampain|دریافت کمپین}
 */
module.exports = update_cmpn;