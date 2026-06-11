/**
 * @fileoverview دریافت فیلترهای اعمال شده روی یک کمپین
 * @module routes/getfilters
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول برای دریافت فیلترهای ذخیره شده یک کمپین استفاده می‌شود.
 * فیلترها شامل مرکز، سطح، جنسیت، رده سنی و ترم تحصیلی هستند.
 */

const express = require('express');
/** @type {express.Router} */
const getfilters = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} CampaignFilters
 * @description فیلترهای اعمال شده روی کمپین
 * @property {string|null} filter_mo - فیلتر مرکز/موسسه (مقدار 'عدم انتخاب' یعنی بدون فیلتر)
 * @property {string|null} filter_level - فیلتر سطح/کلاس
 * @property {string|null} filter_j - فیلتر جنسیت
 * @property {string|null} filter_age - فیلتر رده سنی
 * @property {string|null} filter_SemesterTitle - فیلتر ترم تحصیلی
 */

/**
 * @typedef {Object} GetFiltersResponse
 * @description پاسخ دریافت فیلترها
 * @property {boolean} success - وضعیت عملیات
 * @property {CampaignFilters} [filters] - فیلترهای کمپین (در صورت موفقیت)
 * @property {string} [message] - پیام خطا (در صورت شکست)
 * @property {string} [error] - جزئیات خطا (در صورت شکست)
 */

/**
 * دریافت فیلترهای ذخیره شده یک کمپین
 * @name GET /api/campaigns/:id/filters
 * @function
 * @async
 * @memberof module:routes/getfilters
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.params - پارامترهای مسیر
 * @param {string} req.params.id - شناسه یکتای کمپین (UUID)
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON شامل فیلترهای کمپین
 * 
 * @example request
 * // دریافت فیلترهای کمپین
 * GET /api/campaigns/550e8400-e29b-41d4-a716-446655440000/filters
 * 
 * @example response (200) - موفق
 * {
 *   "success": true,
 *   "filters": {
 *     "filter_mo": "مرکز تهران",
 *     "filter_level": "پیشرفته",
 *     "filter_j": "عدم انتخاب",
 *     "filter_age": "بزرگسال",
 *     "filter_SemesterTitle": "عدم انتخاب"
 *   }
 * }
 * 
 * @example response (400) - عدم وجود شناسه
 * {
 *   "success": false,
 *   "message": "Campaign ID is required."
 * }
 * 
 * @example response (404) - کمپین یافت نشد
 * {
 *   "success": false,
 *   "message": "Campaign not found."
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "success": false,
 *   "message": "Failed to fetch campaign filters",
 *   "error": "Database connection error"
 * }
 * 
 * @see {@link module:routes/excelfilter|اعمال فیلتر و ذخیره دانشجویان}
 * @see {@link module:routes/getallcampain|دریافت اطلاعات کامل کمپین}
 */
getfilters.get('/campaigns/:id/filters', async (req, res) => {
    /**
     * شناسه کمپین از پارامترهای URL
     * @type {string}
     */
    const campaignId = req.params.id;
    
    console.log(`🔍 دریافت فیلترهای کمپین: ${campaignId}`);
    
    // اعتبارسنجی شناسه کمپین
    if (!campaignId) {
        return res.status(400).json({ 
            success: false, 
            message: 'Campaign ID is required.' 
        });
    }
    
    try {
        /**
         * دریافت فیلدهای فیلتر از جدول کمپین
         * فقط ستون‌های مربوط به فیلترها انتخاب می‌شوند
         *
         */
        const [rows] = await db.query(
            `SELECT filter_mo, filter_level, filter_j, filter_age, filter_SemesterTitle 
             FROM campains 
             WHERE campaign_id = ?`,
            [campaignId]
        );
        
        // بررسی وجود کمپین
        if (rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Campaign not found.' 
            });
        }
        
        /**
         * فیلترهای یافت شده
         * @type {CampaignFilters}
         */
        const filters = rows[0];
        
        console.log('✅ فیلترهای یافت شده:', JSON.stringify(filters, null, 2));
        
        // ارسال موفقیت‌آمیز فیلترها
        res.status(200).json({ 
            success: true, 
            filters: filters 
        });
        
    } catch (error) {
        // لاگ خطا برای دیباگ
        console.error('❌ خطا در دریافت فیلترها:', error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch campaign filters', 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports getfilters
 * @type {express.Router}
 * 
 * @see {@link module:routes/excelfilter|اعمال فیلتر روی دانشجویان}
 * @see {@link module:routes/save_campain|ذخیره کمپین با فیلترها}
 */
module.exports = getfilters;