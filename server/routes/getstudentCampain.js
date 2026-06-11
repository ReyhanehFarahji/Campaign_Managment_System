/**
 * @fileoverview دریافت دانشجویان مرتبط با یک کمپین
 * @module routes/getstudentCampain
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * @requires moment-jalaali
 * 
 * @description
 * این ماژول دانشجویان ذخیره شده برای یک کمپین خاص را دریافت می‌کند
 * و تاریخ‌های میلادی را به شمسی تبدیل می‌نماید.
 */

const express = require('express');
/** @type {express.Router} */
const router = express.Router();
const db = require('../db.js');
const moment = require('moment-jalaali');

// تنظیم locale فارسی برای moment
moment.loadPersian({ usePersianDigits: true, dialect: 'persian-modern' });

/**
 * @typedef {Object} StudentCampaignRecord
 * @description رکورد دانشجو در کمپین
 * @property {number} StudentRegisterID - شناسه ثبت‌نام دانشجو
 * @property {string} date - تاریخ ایجاد کمپین (شمسی)
 */

/**
 * @typedef {Object} StudentCampaignRaw
 * @description رکورد خام از دیتابیس
 * @property {number} StudentRegisterID - شناسه ثبت‌نام دانشجو
 * @property {string} date - تاریخ ایجاد کمپین (میلادی)
 */

/**
 * دریافت لیست دانشجویان یک کمپین با تاریخ شمسی
 * @name GET /api/get_student_campain
 * @function
 * @async
 * @memberof module:routes/getstudentCampain
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.query - پارامترهای کوئری
 * @param {string} req.query.campaign_id - شناسه کمپین
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} آرایه‌ای از دانشجویان با تاریخ شمسی
 * 
 * @example request
 * // دریافت دانشجویان کمپین
 * GET /api/get_student_campain?campaign_id=550e8400-e29b-41d4-a716-446655440000
 * 
 * @example response (200) - موفق
 * [
 *   {
 *     "StudentRegisterID": 12345,
 *     "date": "1403/06/15"
 *   },
 *   {
 *     "StudentRegisterID": 12346,
 *     "date": "1403/06/15"
 *   }
 * ]
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "خطا",
 *   "error": "Database connection failed"
 * }
 * 
 * @see {@link module:routes/excelfilter|فیلتر و ذخیره دانشجویان}
 * @see {@link module:routes/getallcampain|دریافت اطلاعات کمپین}
 */
router.get('/get_student_campain', async (req, res) => {
    try {
        /**
         * شناسه کمپین از پارامترهای کوئری
         * @type {string}
         */
        const { campaign_id } = req.query;
        
        /**
         * دریافت دانشجویان مرتبط با کمپین
         * JOIN با جدول campains برای دریافت تاریخ ایجاد کمپین
         *
         */
        const [student_campain] = await db.query(
            `SELECT 
                student_campain.StudentRegisterID, 
                campains.date 
             FROM student_campain 
             JOIN campains ON student_campain.campaign_id = campains.campaign_id 
             WHERE student_campain.campaign_id = ?`,
            [campaign_id]
        );
        
        /**
         * تبدیل تاریخ‌های میلادی به شمسی
         * @type {StudentCampaignRecord[]}
         */
        const result = student_campain.map(record => {
            return {
                ...record,
                /**
                 * تبدیل تاریخ میلادی به فرمت شمسی
                 * مثال: 2024-06-15 → 1403/03/26
                 */
                date: moment(record.date).format('jYYYY/jMM/jDD')
            };
        });
        
        // ارسال پاسخ موفق
        res.status(200).json(result);
        
    } catch (error) {
        // لاگ خطا برای دیباگ
        console.error('❌ خطا در دریافت دانشجویان کمپین:', error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            message: 'خطا', 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports router
 * @type {express.Router}
 * 
 * @see {@link module:routes/excelfilter|ذخیره دانشجویان فیلتر شده}
 * @see {@link module:routes/getallcampain|دریافت اطلاعات کمپین}
 */
module.exports = router;