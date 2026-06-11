/**
 * @fileoverview مدیریت حذف کمپین‌های تبلیغاتی و وابستگی‌های آن‌ها
 * @module routes/delete_cmpn
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول حذف کامل یک کمپین به همراه تمام تنظیمات زمان‌بندی مرتبط با آن است.
 * حذف به صورت تراکنشی (Transactional) انجام می‌شود تا یکپارچگی داده‌ها حفظ شود.
 */

const express = require('express');
/** @type {express.Router} */
const delete_cmpn = express.Router();
const db = require('../db.js');

/**
 * حذف کمپین و تمام وابستگی‌های زمان‌بندی آن
 * @name DELETE /api/campaigns/:id
 * @function
 * @async
 * @memberof module:routes/delete_cmpn
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.params - پارامترهای مسیر
 * @param {string} req.params.id - شناسه یکتای کمپین (UUID)
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {express.Response} پاسخ JSON وضعیت عملیات
 * 
 * @example request
 * // درخواست حذف کمپین با شناسه مشخص
 * DELETE /api/campaigns/550e8400-e29b-41d4-a716-446655440000
 * 
 * @example response (200) - حذف موفق
 * {
 *   "message": "Campaign deleted successfully",
 *   "campaignId": "550e8400-e29b-41d4-a716-446655440000"
 * }
 * 
 * @example response (400) - عدم وجود شناسه
 * {
 *   "message": "Campaign ID is required in URL parameter."
 * }
 * 
 * @example response (404) - کمپین یافت نشد
 * {
 *   "message": "Campaign not found."
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "Failed to delete campaign",
 *   "error": "Database connection error"
 * }
 * 
 * @throws {Error} در صورت خطا در عملیات دیتابیس
 */
delete_cmpn.delete('/campaigns/:id', async (req, res) => {
    /**
     * شناسه کمپین از پارامترهای URL
     * @type {string}
     */
    const campaignIdParam = req.params.id;

    // اعتبارسنجی وجود شناسه
    if (!campaignIdParam) {
        return res.status(400).json({ 
            message: 'Campaign ID is required in URL parameter.' 
        });
    }

    /**
     * دریافت اتصال از استخر اتصالات
     * @type {mysql.PoolConnection}
     */
    const conn = await db.getConnection();
    
    try {
        // شروع تراکنش برای اطمینان از یکپارچگی داده‌ها
        await conn.beginTransaction();

        /**
         * مرحله ۱: حذف وابستگی‌های زمان‌بندی
         * حذف روزهای تعیین شده برای کمپین
         */
        await conn.query(
            "DELETE FROM campaign_days WHERE campaign_id = ?", 
            [campaignIdParam]
        );
        
        /**
         * مرحله ۲: حذف ماه‌های تعیین شده برای کمپین
         */
        await conn.query(
            "DELETE FROM campaign_months WHERE campaign_id = ?", 
            [campaignIdParam]
        );

        /**
         * مرحله ۳: حذف خود کمپین
         */
        const [result] = await conn.query(
            "DELETE FROM campains WHERE campaign_id = ?", 
            [campaignIdParam]
        );

        // بررسی وجود کمپین
        if (result.affectedRows === 0) {
            // در صورت عدم وجود، تراکنش برگشت می‌خورد
            await conn.rollback();
            return res.status(404).json({ 
                message: 'Campaign not found.' 
            });
        }

        // تأیید نهایی تراکنش
        await conn.commit();
        
        // پاسخ موفقیت‌آمیز
        res.status(200).json({ 
            message: 'Campaign deleted successfully', 
            campaignId: campaignIdParam 
        });

    } catch (error) {
        // برگشت تمام تغییرات در صورت بروز هرگونه خطا
        await conn.rollback();
        
        // لاگ خطا برای دیباگ
        console.error("❌ Error deleting campaign:", error);
        
        // پاسخ خطا به کلاینت
        res.status(500).json({ 
            message: 'Failed to delete campaign', 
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
 * @exports delete_cmpn
 * @type {express.Router}
 * 
 * @see {@link module:routes/save_campain|ایجاد کمپین}
 * @see {@link module:routes/update_cmpn|ویرایش کمپین}
 * @see {@link module:routes/getallcampain|دریافت همه کمپین‌ها}
 */
module.exports = delete_cmpn;