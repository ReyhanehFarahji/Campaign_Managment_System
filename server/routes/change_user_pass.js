/**
 * @fileoverview مدیریت تغییر رمز عبور کاربر
 * @module routes/change_user_pass
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول امکان تغییر نام کاربری و رمز عبور را فراهم می‌کند.
 * توجه: در حال حاضر فقط یک کاربر در سیستم وجود دارد.
 */

const express = require('express');
/** @type {express.Router} */
const change_user_pass = express.Router();
const db = require('../db.js');

/**
 * تغییر نام کاربری و رمز عبور
 * @name PUT /api/change-user
 * @function
 * @async
 * @memberof module:routes/change_user_pass
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.body - اطلاعات ورودی
 * @param {string} req.body.username - نام کاربری جدید
 * @param {string} req.body.password - رمز عبور جدید
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {express.Response} پاسخ JSON وضعیت عملیات
 * 
 * @example request
 * // بدنه درخواست
 * {
 *   "username": "admin",
 *   "password": "newPassword123"
 * }
 * 
 * @example response (200) - موفق
 * {
 *   "success": true,
 *   "message": "با موفقیت تغییر یافت"
 * }
 * 
 * @example response (400) - خطای اعتبارسنجی
 * {
 *   "success": false,
 *   "message": "نام کاربری و رمز عبور الزامی است"
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "success": false,
 *   "message": "خطا در پردازش درخواست"
 * }
 */
change_user_pass.put('/change-user', async (req, res) => {
    try {
        /** @type {{username: string, password: string}} */
        const { username, password } = req.body;
        
        // اعتبارسنجی ورودی‌ها
        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'نام کاربری و رمز عبور الزامی است' 
            });
        }

        /**
         * به‌روزرسانی کاربر در دیتابیس
         */
        const [result] = await db.query(
            'UPDATE user SET username = ?, password = ?',
            [username, password]
        );

        // بررسی موفقیت به‌روزرسانی
        if (result.affectedRows === 0) {
            return res.status(500).json({ 
                success: false, 
                message: 'خطا در بروزرسانی' 
            });
        }

        // پاسخ موفقیت‌آمیز
        res.json({ 
            success: true, 
            message: 'با موفقیت تغییر یافت' 
        });
        
    } catch (error) {
        // لاگ خطا برای دیباگ
        console.error('Error in change-user:', error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            success: false, 
            message: 'خطا در پردازش درخواست' 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports change_user_pass
 * @type {express.Router}
 */
module.exports = change_user_pass;