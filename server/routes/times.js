/**
 * @fileoverview دریافت زمان واقعی سرور
 * @module routes/times
 * @version 1.0.0
 * @requires express
 * 
 * @description
 * این ماژول زمان واقعی سرور را برمی‌گرداند (نه زمان سیستم کاربر).
 * برای همگام‌سازی زمان در کلاینت و بررسی آفست زمانی استفاده می‌شود.
 */

const express = require('express');
/** @type {express.Router} */
const router = express.Router();

/**
 * @typedef {Object} ServerTime
 * @description اطلاعات زمان سرور
 * @property {number} timestamp - Timestamp به میلی‌ثانیه (Unix epoch)
 * @property {string} iso - زمان به فرمت ISO 8601
 * @property {number} hours - ساعت فعلی سرور (0-23)
 * @property {number} minutes - دقیقه فعلی سرور (0-59)
 */

/**
 * @typedef {Object} ServerTimeResponse
 * @description پاسخ زمان سرور
 * @property {number} timestamp - مثال: 1700000000000
 * @property {string} iso - مثال: "2024-01-15T10:30:00.000Z"
 * @property {number} hours - مثال: 14 (ساعت ۲ بعد از ظهر)
 * @property {number} minutes - مثال: 30
 */

/**
 * دریافت زمان واقعی سرور
 * @name GET /api/server-time
 * @function
 * @memberof module:routes/times
 * 
 * @description
 * این endpoint زمان واقعی سرور را برمی‌گرداند.
 * برای محاسبه اختلاف زمانی بین کلاینت و سرور،
 * یا نمایش زمان سرور در داشبورد مدیریت استفاده می‌شود.
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {express.Response} پاسخ JSON شامل زمان سرور
 * 
 * @example
 * // درخواست از کلاینت
 * fetch('/api/server-time')
 *   .then(res => res.json())
 *   .then(data => {
 *     console.log(data.timestamp); // 1700000000000
 *     console.log(data.iso);       // "2024-01-15T10:30:00.000Z"
 *     console.log(data.hours);     // 14
 *     console.log(data.minutes);   // 30
 *   });
 * 
 * @example response (200)
 * {
 *   "timestamp": 1700000000000,
 *   "iso": "2024-01-15T10:30:00.000Z",
 *   "hours": 14,
 *   "minutes": 30
 * }
 * 
 * @example
 * // محاسبه اختلاف زمان کلاینت و سرور
 * const serverTime = data.timestamp;
 * const clientTime = Date.now();
 * const diff = clientTime - serverTime; // اختلاف به میلی‌ثانیه
 * console.log(`اختلاف زمان: ${diff}ms`);
 * 
 * @see {@link module:app|سرور اصلی}
 */
router.get('/server-time', (req, res) => {
    /**
     * زمان فعلی سرور
     * new Date() زمان واقعی سیستمی که سرور روی آن اجراست را برمی‌گرداند
     * @type {Date}
     */
    const serverDate = new Date();
    
    /**
     * پاسخ زمان سرور
     * @type {ServerTimeResponse}
     */
    res.json({
        /** @property {number} timestamp - میلی‌ثانیه از ۱ ژانویه ۱۹۷۰ */
        timestamp: serverDate.getTime(),
        
        /** @property {string} iso - فرمت استاندارد ISO 8601 (UTC) */
        iso: serverDate.toISOString(),
        
        /** @property {number} hours - ساعت به وقت محلی سرور (0-23) */
        hours: serverDate.getHours(),
        
        /** @property {number} minutes - دقیقه به وقت محلی سرور (0-59) */
        minutes: serverDate.getMinutes()
    });
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports router
 * @type {express.Router}
 * 
 * @see {@link module:routes/notification|نوتیفیکیشن‌ها (استفاده از زمان سرور)}
 */
module.exports = router;