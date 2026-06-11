/**
 * @fileoverview آپلود و پردازش فایل Excel مخاطبین
 * @module routes/uploadExcel
 * @version 1.0.0
 * @requires express
 * @requires multer
 * @requires exceljs
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول آپلود فایل Excel، استخراج اطلاعات دانشجویان،
 * محاسبه رده سنی و ذخیره آن‌ها در دیتابیس است.
 * قبل از ذخیره‌سازی جدید، تمام داده‌های قبلی پاک می‌شوند.
 */

const express = require('express');
const multer = require('multer');
const ExcelJS = require('exceljs');
const pool = require('../db.js');

/** @type {express.Router} */
const router = express.Router();

/**
 * تنظیمات multer برای ذخیره‌سازی در حافظه
 * فایل‌ها در memory ذخیره می‌شوند تا مستقیماً پردازش شوند
 * @type {multer.Multer}
 */
const upload = multer({ storage: multer.memoryStorage() });

/**
 * @typedef {Object} StudentRecord
 * @description رکورد دانشجو برای درج در دیتابیس
 * @property {string} StudentRegisterID - شناسه ثبت‌نام دانشجو
 * @property {string} CenterName - نام مرکز/موسسه
 * @property {string} ClassroomTitle - عنوان کلاس
 * @property {string} Sex - جنسیت
 * @property {string} rade_seni - رده سنی (محاسبه شده)
 * @property {string} SemesterTitle - عنوان ترم
 * @property {string} FirstName - نام
 * @property {string} LastName - نام خانوادگی
 * @property {string} Mobile - شماره موبایل
 */

/**
 * @typedef {Object} UploadExcelResponse
 * @description پاسخ آپلود فایل
 * @property {string} message - پیام وضعیت
 * @property {number} insertedRows - تعداد رکوردهای درج شده
 */

/**
 * @typedef {'نوجوانان'|'جوانان'|'بزرگسالان'|'نامشخص'|'فرمت تاریخ نامعتبر'|'خطا در پردازش تاریخ'} AgeCategory
 * @description دسته‌بندی رده سنی
 */

// -------------------- توابع کمکی --------------------

/**
 * محاسبه رده سنی بر اساس تاریخ تولد شمسی
 * @function getAgeCategory
 * @param {string|number} birthDateSolar - تاریخ تولد شمسی (مثال: "1385/04/15")
 * @returns {AgeCategory} رده سنی محاسبه شده
 * 
 * @description
 * رده‌بندی سنی:
 * - کمتر از ۱۸ سال: نوجوانان
 * - بین ۱۸ تا ۳۰ سال: جوانان
 * - ۳۰ سال به بالا: بزرگسالان
 * 
 * @example
 * getAgeCategory("1385/04/15"); // "جوانان" (۱۴۰۴ - ۱۳۸۵ = ۱۹ سال)
 * getAgeCategory("1395/01/01"); // "نوجوانان" (۱۴۰۴ - ۱۳۹۵ = ۹ سال)
 * getAgeCategory("1370/12/30"); // "بزرگسالان" (۱۴۰۴ - ۱۳۷۰ = ۳۴ سال)
 * getAgeCategory(null);         // "نامشخص"
 * getAgeCategory("تاریخ");      // "فرمت تاریخ نامعتبر"
 */
function getAgeCategory(birthDateSolar) {
    if (!birthDateSolar) return 'نامشخص';
    
    try {
        const dateStr = birthDateSolar.toString();
        const parts = dateStr.split('/');
        
        // اعتبارسنجی فرمت تاریخ (باید ۳ بخش داشته باشد)
        if (parts.length !== 3) return 'فرمت تاریخ نامعتبر';

        /**
         * سال تولد
         * @type {number}
         */
        const birthYear = parseInt(parts[0], 10);
        
        /**
         * سال جاری شمسی
         * @type {number}
         */
        const currentYear = 1405;
        
        /**
         * محاسبه سن
         * @type {number}
         */
        const age = currentYear - birthYear;

        // تعیین رده سنی
        if (age < 18) return 'نوجوانان';
        if (age >= 18 && age < 30) return 'جوانان';
        return 'بزرگسالان';
        
    } catch (e) {
        return 'خطا در پردازش تاریخ';
    }
}

// -------------------- API Endpoint --------------------

/**
 * آپلود فایل Excel و ذخیره اطلاعات دانشجویان
 * @name POST /api/upload-excel
 * @function
 * @async
 * @memberof module:routes/uploadExcel
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {Object} req.file - فایل آپلود شده (multer)
 * @param {Buffer} req.file.buffer - محتوای فایل Excel
 * @param {string} req.file.originalname - نام اصلی فایل
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {Promise<express.Response>} پاسخ JSON وضعیت آپلود
 * 
 * @example
 * // آپلود با FormData در فرانت‌اند
 * const formData = new FormData();
 * formData.append('excelFile', fileInput.files[0]);
 * 
 * fetch('/api/upload-excel', {
 *   method: 'POST',
 *   body: formData
 * });
 * 
 * @example response (200) - موفق
 * {
 *   "message": "فایل با موفقیت پردازش شد",
 *   "insertedRows": 150
 * }
 * 
 * @example response (400) - فایل ارسال نشده
 * {
 *   "message": "فایلی ارسال نشده است."
 * }
 * 
 * @example response (400) - ستون گم شده
 * {
 *   "message": "ستون StudentRegisterID در فایل اکسل یافت نشد."
 * }
 * 
 * @example response (400) - بدون داده معتبر
 * {
 *   "message": "هیچ داده معتبری در فایل یافت نشد."
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "message": "خطای سرور",
 *   "error": "Table 'students' doesn't exist"
 * }
 * 
 * @see {@link module:routes/excelfilter|فیلتر دانشجویان}
 * @see {@link module:routes/getstudentCampain|دریافت دانشجویان کمپین}
 */
router.post('/upload-excel', upload.single('excelFile'), async (req, res) => {
    try {
        // اعتبارسنجی وجود فایل
        if (!req.file) {
            return res.status(400).json({ 
                message: 'فایلی ارسال نشده است.' 
            });
        }

        /**
         * بارگذاری فایل Excel
         * @type {ExcelJS.Workbook}
         */
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(req.file.buffer);
        
        /**
         * اولین شیت فایل Excel
         * @type {ExcelJS.Worksheet}
         */
        const worksheet = workbook.worksheets[0];

        /**
         * نگاشت هدرها به شماره ستون
         * @type {Object.<string, number>}
         */
        let headers = {};
        
        // استخراج هدرها از ردیف اول با حذف فاصله‌های اضافی
        worksheet.getRow(1).eachCell((cell, colNumber) => {
            const headerName = cell.value ? cell.value.toString().trim() : '';
            headers[headerName] = colNumber;
        });

        console.log('📋 هدرهای یافت شده:', Object.keys(headers).join(', '));

        /**
         * فیلدهای اجباری فایل Excel
         * @type {string[]}
         */
        const requiredFields = [
            'StudentRegisterID', 
            'CenterName', 
            'ClassroomTitle', 
            'Sex', 
            'BirthDate_Solar', 
            'SemesterTitle',
            'FirstName',
            'LastName',
            'Mobile'
        ];
        
        // بررسی وجود تمام فیلدهای اجباری
        for (let field of requiredFields) {
            if (!headers[field]) {
                return res.status(400).json({ 
                    message: `ستون ${field} در فایل اکسل یافت نشد.` 
                });
            }
        }

        /**
         * آرایه داده‌های استخراج شده
         */
        let studentsData = [];
        
        /**
         * شمارنده ردیف‌های پردازش شده
         * @type {number}
         */
        let processedRows = 0;
        let skippedRows = 0;

        // پردازش هر ردیف (به جز ردیف هدر)
        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return; // رد کردن ردیف هدر
            
            /**
             * تابع کمکی برای دریافت مقدار سلول
             * @param {string} key - نام ستون
             * @returns {*} مقدار سلول
             */
            const getVal = (key) => row.getCell(headers[key]).value;
            
            /**
             * محاسبه رده سنی بر اساس تاریخ تولد
             * @type {AgeCategory}
             */
            const radeSen = getAgeCategory(getVal('BirthDate_Solar'));

            /**
             * آرایه داده‌های یک دانشجو
             */
            const student = [
                getVal('StudentRegisterID')?.toString() || null,
                getVal('CenterName')?.toString() || null,
                getVal('ClassroomTitle')?.toString() || null,
                getVal('Sex')?.toString() || null,
                radeSen,
                getVal('SemesterTitle')?.toString() || null,
                getVal('FirstName')?.toString() || null,
                getVal('LastName')?.toString() || null,
                getVal('Mobile')?.toString() || null,
            ];

            // فقط ردیف‌هایی که StudentRegisterID دارند ذخیره می‌شوند
            if (student[0]) {
                studentsData.push(student);
                processedRows++;
            } else {
                skippedRows++;
            }
        });

        console.log(`📊 ${processedRows} ردیف پردازش شد، ${skippedRows} ردیف رد شد`);

        // بررسی وجود داده معتبر
        if (studentsData.length === 0) {
            return res.status(400).json({ 
                message: 'هیچ داده معتبری در فایل یافت نشد.' 
            });
        }

        /**
         * دریافت اتصال از استخر
         * @type {mysql.PoolConnection}
         */
        const connection = await pool.getConnection();
        
        try {
            // شروع تراکنش
            await connection.beginTransaction();

            /**
             * حذف تمام داده‌های قبلی
             * استراتژی: پاکسازی کامل و درج داده‌های جدید
             *
             */
            await connection.query('DELETE FROM students');
            console.log('🗑️ داده‌های قبلی حذف شدند');
            
            /**
             * درج دسته‌ای داده‌های جدید
             * استفاده از INSERT ... VALUES ? برای عملکرد بهتر
             *
             */
            const [insertResult] = await connection.query(
                `INSERT INTO students (
                    StudentRegisterID, CenterName, ClassroomTitle, 
                    Sex, rade_seni, SemesterTitle, 
                    FirstName, LastName, Mobile
                ) VALUES ?`,
                [studentsData]
            );

            // تأیید تراکنش
            await connection.commit();
            
            console.log(`✅ ${insertResult.affectedRows} رکورد در دیتابیس ذخیره شد`);
            
            /**
             * پاسخ موفقیت‌آمیز
             * @type {UploadExcelResponse}
             */
            res.json({ 
                message: 'فایل با موفقیت پردازش شد', 
                insertedRows: studentsData.length 
            });
            
        } catch (transactionError) {
            // برگشت تراکنش در صورت خطا
            await connection.rollback();
            throw transactionError; // ارسال به بلوک catch اصلی
        } finally {
            /**
             * آزادسازی اتصال
             */
            connection.release();
        }

    } catch (error) {
        // لاگ خطا
        console.error('❌ خطا در آپلود فایل:', error);
        
        // پاسخ خطا
        res.status(500).json({ 
            message: 'خطای سرور', 
            error: error.message 
        });
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports router
 * @type {express.Router}
 * 
 * @see {@link module:routes/excelfilter|فیلتر دانشجویان}
 * @see {@link module:routes/getstudentCampain|دریافت دانشجویان کمپین}
 */
module.exports = router;