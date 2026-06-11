/**
 * @fileoverview دریافت اطلاعات کامل کمپین‌ها شامل تنظیمات زمان‌بندی
 * @module routes/getallcampain
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول دریافت اطلاعات کامل یک کمپین به همراه
 * تمام تنظیمات زمان‌بندی (ماه‌ها و روزهای انتخاب شده) است.
 */

const express = require('express');
/** @type {express.Router} */
const getallcampain = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} ScheduleSettings
 * @description تنظیمات زمان‌بندی کمپین
 * @property {number[]} monthNumber - آرایه روزهای انتخاب شده برای هر ماه
 * @example
 * // ماه ۱ (فروردین): روزهای ۱ و ۱۵
 * // ماه ۲ (اردیبهشت): روزهای ۵، ۱۰، ۲۰
 * {
 *   "1": [1, 15],
 *   "2": [5, 10, 20]
 * }
 */

/**
 * @typedef {Object} CampaignFull
 * @description اطلاعات کامل یک کمپین
 * @property {string} campaign_id - شناسه یکتای کمپین (UUID)
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام تبلیغاتی
 * @property {string} date - تاریخ ایجاد کمپین
 * @property {string} repeatt - الگوی تکرار
 * @property {string} status - وضعیت کمپین (active/inactive)
 * @property {string|null} last_sent_jalali - آخرین تاریخ ارسال
 * @property {ScheduleSettings} scheduleSettings - تنظیمات زمان‌بندی
 */

/**
 * دریافت اطلاعات کامل یک کمپین با تنظیمات زمان‌بندی
 * @name GET /api/campaigns/:id
 * @function
 * @async
 * @memberof module:routes/getallcampain
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.params - پارامترهای مسیر
 * @param {string} req.params.id - شناسه یکتای کمپین (UUID)
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON شامل اطلاعات کامل کمپین
 * 
 * @example request
 * // دریافت کمپین با شناسه مشخص
 * GET /api/campaigns/550e8400-e29b-41d4-a716-446655440000
 * 
 * @example response (200) - موفق
 * {
 *   "campaign_id": "550e8400-e29b-41d4-a716-446655440000",
 *   "title": "کمپین نوروزی",
 *   "msg": "سال نو مبارک!",
 *   "date": "2024-03-15",
 *   "repeatt": "custom",
 *   "status": "active",
 *   "last_sent_jalali": "1403/1/1",
 *   "scheduleSettings": {
 *     "1": [1, 2, 3, 4],
 *     "2": [15, 20]
 *   }
 * }
 * 
 * @example response (400) - عدم وجود شناسه
 * {
 *   "message": "Campaign ID is required."
 * }
 * 
 * @example response (404) - کمپین یافت نشد
 * {
 *   "message": "Campaign not found."
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "Failed to fetch campaign",
 *   "error": "Database connection error"
 * }
 * 
 * @see {@link module:routes/save_campain|ایجاد کمپین جدید}
 * @see {@link module:routes/update_cmpn|ویرایش کمپین}
 * @see {@link module:routes/delete_cmpn|حذف کمپین}
 */
getallcampain.get('/campaigns/:id', async (req, res) => {
    /**
     * شناسه کمپین از پارامترهای URL
     * @type {string}
     */
    const campaignId = req.params.id;
    
    // اعتبارسنجی شناسه
    if (!campaignId) {
        return res.status(400).json({ 
            message: 'Campaign ID is required.' 
        });
    }
    
    try {
        /**
         * مرحله ۱: دریافت اطلاعات اصلی کمپین
         */
        const [campaignRows] = await db.query(
            'SELECT * FROM campains WHERE campaign_id = ?',
            [campaignId]
        );
        
        // بررسی وجود کمپین
        if (campaignRows.length === 0) {
            return res.status(404).json({ 
                message: 'Campaign not found.' 
            });
        }
        
        /**
         * اطلاعات اصلی کمپین
         * @type {CampaignFull}
         */
        const campaign = campaignRows[0];
        
        /**
         * مرحله ۲: دریافت ماه‌های انتخاب شده برای این کمپین
         */
        const [monthRows] = await db.query(
            'SELECT id, month_number FROM campaign_months WHERE campaign_id = ?',
            [campaignId]
        );
        
        /**
         * مرحله ۳: دریافت روزهای انتخاب شده برای هر ماه
         * @type {ScheduleSettings}
         */
        const scheduleSettings = {};
        
        // حلقه روی هر ماه برای دریافت روزهای آن
        for (const month of monthRows) {
            /**
             * دریافت روزهای مرتبط با این ماه
             */
            const [dayRows] = await db.query(
                'SELECT day_number FROM campaign_days WHERE month_id = ? ORDER BY day_number',
                [month.id]
            );
            
            // ذخیره آرایه روزها برای این ماه
            scheduleSettings[month.month_number] = dayRows.map(d => d.day_number);
        }
        
        /**
         * مرحله ۴: اضافه کردن تنظیمات زمان‌بندی به آبجکت کمپین
         */
        campaign.scheduleSettings = scheduleSettings;
        
        // ارسال پاسخ کامل
        res.status(200).json(campaign);
        
    } catch (error) {
        // لاگ خطا برای دیباگ
        console.error('❌ Error fetching campaign:', error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            message: 'Failed to fetch campaign', 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports getallcampain
 * @type {express.Router}
 * 
 * @see {@link module:routes/save_campain|ایجاد کمپین}
 * @see {@link module:routes/delete_cmpn|حذف کمپین}
 * @see {@link module:routes/update_cmpn|ویرایش کمپین}
 */
module.exports = getallcampain;