/**
 * @fileoverview دریافت اطلاعات کاربری ادمین سیستم
 * @module routes/get_user_pass
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول برای دریافت نام کاربری و رمز عبور ادمین فعلی سیستم استفاده می‌شود.
 * توجه: در حال حاضر فقط یک کاربر ادمین در سیستم وجود دارد.
 */

const express = require('express');
/** @type {express.Router} */
const get_user_pass = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} UserCredentials
 * @property {string} username - نام کاربری ادمین
 * @property {string} password - رمز عبور ادمین
 */

/**
 * دریافت اطلاعات کاربری ادمین
 * @name GET /api/get_username
 * @function
 * @async
 * @memberof module:routes/get_user_pass
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON شامل اطلاعات کاربری
 * 
 * @example response (200) - موفق
 * {
 *   "username": "admin",
 *   "password": "hashedPassword123"
 * }
 * 
 * @example response (404) - ادمین یافت نشد
 * {
 *   "message": "ادمین پیدا نشد"
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "خطا در دریافت نام کاربری",
 *   "error": "Database connection failed"
 * }
 * 
 * @see {@link module:routes/change_user_pass|تغییر رمز عبور}
 */
get_user_pass.get('/get_username', async (req, res) => {
    try {
        /**
         * دریافت اولین (و تنها) رکورد کاربر ادمین
         */
        const [rows] = await db.query(
            'SELECT username, password FROM user LIMIT 1'
        );

        // بررسی وجود ادمین در دیتابیس
        if (!rows || rows.length === 0) {
            return res.status(404).json({ 
                message: 'ادمین پیدا نشد' 
            });
        }

        /**
         * اطلاعات کاربری ادمین
         * @type {UserCredentials}
         */
        const userData = rows[0];

        // ارسال اطلاعات کاربری (شامل username و password)
        res.status(200).json(userData);
        
    } catch (error) {
        // لاگ خطا برای دیباگ
        console.error('❌ خطا در دریافت اطلاعات کاربری:', error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            message: 'خطا در دریافت نام کاربری', 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports get_user_pass
 * @type {express.Router}
 * 
 * @see {@link module:routes/change_user_pass|تغییر نام کاربری و رمز عبور}
 */
module.exports = get_user_pass;