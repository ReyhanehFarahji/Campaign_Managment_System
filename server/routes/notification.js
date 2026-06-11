/**
 * @fileoverview مدیریت نوتیفیکیشن‌ها و لاگ پیام‌های ارسالی
 * @module routes/notification
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * @requires moment-jalaali
 * 
 * @description
 * این ماژول مسئول نمایش وضعیت پیام‌های ارسال شده، آمار کلی،
 * آمار امروز و تشخیص پیام‌های جدید است.
 * همچنین مدیریت تبدیل زمان UTC به زمان ایران را بر عهده دارد.
 */

const express = require('express');
/** @type {express.Router} */
const Notification = express.Router();
const db = require('../db.js');
const moment = require('moment-jalaali');

// تنظیم locale فارسی
moment.loadPersian({ usePersianDigits: true, dialect: 'persian-modern' });

/**
 * @typedef {Object} MessageLog
 * @description لاگ پیام ارسالی
 * @property {number} id - شناسه لاگ
 * @property {string} campaign_id - شناسه کمپین
 * @property {string} phone_number - شماره تلفن مقصد
 * @property {string} sent_date - تاریخ ارسال
 * @property {string} status - وضعیت ارسال (sent/failed)
 * @property {number} students_count - تعداد دانشجویان
 * @property {string} [campaign_title] - عنوان کمپین (از JOIN)
 * @property {string} [message] - متن پیام (از JOIN)
 */

/**
 * @typedef {Object} NotificationStats
 * @description آمار نوتیفیکیشن‌ها
 * @property {boolean} success - وضعیت عملیات
 * @property {number} total - تعداد کل پیام‌های ارسال شده
 * @property {number} today - تعداد پیام‌های امروز
 * @property {number} students - مجموع دانشجویان دریافت‌کننده
 * @property {MessageLog[]} logs - لیست لاگ‌ها (حداکثر ۵۰ مورد)
 * @property {string} serverTime - زمان فعلی سرور به شمسی
 */

/**
 * @typedef {Object} NewMessagesCheck
 * @description نتیجه بررسی پیام‌های جدید
 * @property {boolean} hasNew - آیا پیام جدید وجود دارد؟
 * @property {number} count - تعداد پیام‌های جدید
 * @property {string} checkTime - زمان بررسی
 */

// -------------------- توابع کمکی --------------------

/**
 * تبدیل زمان UTC به زمان ایران (بدون DST)
 * @function getIranTime
 * @param {Date} [date=new Date()] - تاریخ ورودی (UTC)
 * @returns {Date} تاریخ تبدیل شده به وقت ایران (+3:30)
 * 
 * @description
 * این تابع زمان UTC را با اضافه کردن ۳ ساعت و ۳۰ دقیقه
 * به زمان ایران تبدیل می‌کند و carry-over روز، ماه و سال را مدیریت می‌نماید.
 * 
 * @example
 * const iranTime = getIranTime(new Date());
 * console.log(iranTime); // 2024-03-21T14:00:00.000Z (معادل ۱۷:۳۰ ایران)
 */
function getIranTime(date = new Date()) {
    /** @type {number} افست ساعت */
    const offsetHours = 3;
    /** @type {number} افست دقیقه */
    const offsetMinutes = 30;
    
    const utcHours = date.getUTCHours();
    const utcMinutes = date.getUTCMinutes();
    const utcDate = date.getUTCDate();
    const utcMonth = date.getUTCMonth();
    const utcFullYear = date.getUTCFullYear();
    const utcSeconds = date.getUTCSeconds();
    
    let iranHours = utcHours + offsetHours;
    let iranMinutes = utcMinutes + offsetMinutes;
    let iranDate = utcDate;
    let iranMonth = utcMonth;
    let iranYear = utcFullYear;
    
    // مدیریت carry-over دقیقه
    if (iranMinutes >= 60) {
        iranMinutes -= 60;
        iranHours += 1;
    }
    
    // مدیریت carry-over ساعت
    if (iranHours >= 24) {
        iranHours -= 24;
        iranDate += 1;
        
        // مدیریت carry-over روز
        const daysInMonth = new Date(iranYear, iranMonth + 1, 0).getDate();
        if (iranDate > daysInMonth) {
            iranDate = 1;
            iranMonth += 1;
            if (iranMonth > 11) {
                iranMonth = 0;
                iranYear += 1;
            }
        }
    }
    
    return new Date(iranYear, iranMonth, iranDate, iranHours, iranMinutes, utcSeconds);
}

// -------------------- API Endpoints --------------------

/**
 * دریافت لیست پیام‌های ارسال شده و آمار کلی
 * @name GET /api/notifications
 * @function
 * @async
 * @memberof module:routes/notification
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON شامل آمار و لاگ پیام‌ها
 * 
 * @example response (200)
 * {
 *   "success": true,
 *   "total": 1500,
 *   "today": 45,
 *   "students": 3200,
 *   "logs": [
 *     {
 *       "id": 1,
 *       "campaign_id": "uuid...",
 *       "phone_number": "09123456789",
 *       "sent_date": "2024-01-15 10:30:00",
 *       "status": "sent",
 *       "students_count": 150,
 *       "campaign_title": "کمپین نوروزی",
 *       "message": "سال نو مبارک!"
 *     }
 *   ],
 *   "serverTime": "1403/11/15 14:30:45"
 * }
 * 
 * @example response (500)
 * {
 *   "success": false,
 *   "error": "Database connection error"
 * }
 */
Notification.get('/notifications', async (req, res) => {
    try {
        // دریافت زمان ایران
        const iranNow = getIranTime();
        const todayMoment = moment(iranNow);
        /** @type {string} تاریخ امروز به شمسی */
        const today = todayMoment.format('jYYYY/jMM/jDD');
        
        /**
         * دریافت ۵۰ لاگ آخر با اطلاعات کمپین
         */
        const [logs] = await db.query(`
            SELECT 
                ml.*,
                c.title as campaign_title,
                c.msg as message
            FROM message_logs ml
            LEFT JOIN campains c ON ml.campaign_id = c.campaign_id
            ORDER BY ml.sent_date DESC
            LIMIT 50
        `);
        
        /**
         * آمار کل پیام‌های ارسال شده
         */
        const [totalCount] = await db.query(
            `SELECT COUNT(*) as count FROM message_logs WHERE status = 'sent'`
        );
        
        /**
         * آمار پیام‌های امروز
         */
        const [todayCount] = await db.query(
            `SELECT COUNT(*) as count FROM message_logs 
             WHERE DATE(sent_date) = CURDATE() AND status = 'sent'`
        );
        
        /**
         * مجموع دانشجویان دریافت‌کننده پیام
         */
        const [studentsCount] = await db.query(
            `SELECT COALESCE(SUM(students_count), 0) as total 
             FROM message_logs WHERE status = 'sent'`
        );
        
        /**
         * پاسخ نهایی
         * @type {NotificationStats}
         */
        res.json({
            success: true,
            total: totalCount[0].count,
            today: todayCount[0].count,
            students: studentsCount[0].total,
            logs: logs,
            serverTime: moment(iranNow).format('jYYYY/jMM/jDD HH:mm:ss')
        });
        
    } catch (error) {
        console.error('❌ خطا در دریافت نوتیفیکیشن‌ها:', error);
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

/**
 * بررسی پیام‌های جدید در ۱۰ ثانیه اخیر
 * @name GET /api/check-new-messages
 * @function
 * @async
 * @memberof module:routes/notification
 * 
 * @description
 * این endpoint برای polling استفاده می‌شود و بررسی می‌کند
 * آیا در ۱۰ ثانیه اخیر پیام جدیدی ارسال شده است یا خیر.
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON وضعیت پیام‌های جدید
 * 
 * @example response (200) - پیام جدید وجود دارد
 * {
 *   "hasNew": true,
 *   "count": 5,
 *   "checkTime": "1403/11/15 14:30:45"
 * }
 * 
 * @example response (200) - پیام جدید وجود ندارد
 * {
 *   "hasNew": false,
 *   "count": 0,
 *   "checkTime": "1403/11/15 14:30:45"
 * }
 * 
 * @example response (500)
 * {
 *   "hasNew": false,
 *   "error": "Database connection error"
 * }
 */
Notification.get('/check-new-messages', async (req, res) => {
    try {
        // دریافت زمان ایران
        const iranNow = getIranTime();
        
        /**
         * محاسبه ۱۰ ثانیه قبل
         * @type {Date}
         */
        const tenSecondsAgo = new Date(iranNow.getTime() - 10000);
        
        /**
         * فرمت تاریخ برای کوئری SQL
         * @type {string}
         */
        const year = tenSecondsAgo.getFullYear();
        const month = String(tenSecondsAgo.getMonth() + 1).padStart(2, '0');
        const day = String(tenSecondsAgo.getDate()).padStart(2, '0');
        const hours = String(tenSecondsAgo.getHours()).padStart(2, '0');
        const minutes = String(tenSecondsAgo.getMinutes()).padStart(2, '0');
        const seconds = String(tenSecondsAgo.getSeconds()).padStart(2, '0');
        
        const tenSecondsAgoStr = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        
        /**
         * شمارش پیام‌های جدید
         */
        const [newMessages] = await db.query(`
            SELECT COUNT(*) as count 
            FROM message_logs 
            WHERE sent_date > ? AND status = 'sent'
        `, [tenSecondsAgoStr]);
        
        /**
         * پاسخ نهایی
         * @type {NewMessagesCheck}
         */
        res.json({
            hasNew: newMessages[0].count > 0,
            count: newMessages[0].count,
            checkTime: moment(iranNow).format('jYYYY/jMM/jDD HH:mm:ss')
        });
        
    } catch (error) {
        console.error('❌ خطا در بررسی پیام‌های جدید:', error);
        res.json({ 
            hasNew: false, 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports Notification
 * @type {express.Router}
 * 
 * @see {@link module:routes/save_campain|ذخیره کمپین}
 * @see {@link module:routes/getallcampain|دریافت کمپین‌ها}
 */
module.exports = Notification;