/**
 * @fileoverview ماژول اتصال به پایگاه داده MySQL
 * @module db
 * @version 1.0.0
 * @requires mysql2/promise
 * 
 * @description
 * ایجاد و مدیریت Connection Pool برای ارتباط با MySQL
 * استفاده از Connection Pool به جای ایجاد اتصال جدید در هر درخواست
 */

const mysql = require('mysql2/promise');

/**
 * استخر اتصالات پایگاه داده
 * @constant {mysql.Pool}
 * @type {Object}
 * 
 * @property {string} host - آدرس هاست دیتابیس (localhost)
 * @property {string} user - نام کاربری دیتابیس (root)
 * @property {string} password - رمز عبور دیتابیس
 * @property {string} database - نام دیتابیس (campain)
 * @property {string} timezone - منطقه زمانی (+03:30 تهران)
 * @property {boolean} waitForConnections - انتظار برای اتصال آزاد در صورت پر بودن استخر
 * 
 * @example
 * // استفاده در فایل‌های دیگر
 * const db = require('./db');
 * const [rows] = await db.query('SELECT * FROM campains WHERE status = ?', ['active']);
 * 
 * @throws {Error} در صورت عدم توانایی در اتصال به MySQL
 */
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campain',
    timezone: '+03:30',
    waitForConnections: true,
    connectionLimit: 10,        // حداکثر تعداد اتصالات همزمان
    queueLimit: 0               // 0 = بدون محدودیت صف
});

/**
 * اکسپورت استخر اتصالات برای استفاده در سایر ماژول‌ها
 * @exports pool
 * @type {mysql.Pool}
 */
module.exports = pool;