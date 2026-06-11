/**
 * @fileoverview فیلتر و ذخیره دانشجویان برای کمپین‌های تبلیغاتی
 * @module routes/excelfilter
 * @version 1.0.0
 * @requires express
 * @requires ../db
 * 
 * @description
 * این ماژول مسئول فیلتر کردن دانشجویان بر اساس معیارهای مختلف
 * و ذخیره آن‌ها در جدول student_campain برای ارسال پیامک است.
 */

const express = require('express');
/** @type {express.Router} */
const router = express.Router();
const db = require('../db.js');

/**
 * @typedef {Object} CampaignFilters
 * @property {string} [filter_mo] - فیلتر مرکز/موسسه
 * @property {string} [filter_level] - فیلتر سطح/کلاس
 * @property {string} [filter_j] - فیلتر جنسیت
 * @property {string} [filter_age] - فیلتر رده سنی
 * @property {string} [filter_SemesterTitle] - فیلتر ترم تحصیلی
 */

/**
 * @typedef {Object} SaveFilteredStudentsRequest
 * @property {string} campaign_id - شناسه کمپین
 * @property {CampaignFilters} filters - فیلترهای اعمال شده
 */

/**
 * @typedef {Object} Student
 * @property {number} StudentRegisterID - شناسه ثبت‌نام دانشجو
 * @property {string} CenterName - نام مرکز
 * @property {string} ClassroomTitle - عنوان کلاس
 * @property {string} Sex - جنسیت
 * @property {string} rade_seni - رده سنی
 * @property {string} SemesterTitle - عنوان ترم
 */

/**
 * فیلتر و ذخیره دانشجویان برای یک کمپین
 * @name POST /api/save-filtered-students
 * @function
 * @async
 * @memberof module:routes/excelfilter
 * 
 * @param {express.Request} req - آبجکت درخواست
 * @param {SaveFilteredStudentsRequest} req.body - اطلاعات فیلتر و کمپین
 * 
 * @param {express.Response} res - آبجکت پاسخ
 * @returns {express.Response} پاسخ JSON وضعیت عملیات
 * 
 * @example request
 * // نمونه درخواست
 * {
 *   "campaign_id": "550e8400-e29b-41d4-a716-446655440000",
 *   "filters": {
 *     "filter_mo": "مرکز تهران",
 *     "filter_level": "پیشرفته",
 *     "filter_j": "زن",
 *     "filter_age": "بزرگسال",
 *     "filter_SemesterTitle": "ترم تابستان"
 *   }
 * }
 * 
 * @example response (200) - ذخیره موفق
 * {
 *   "success": true,
 *   "message": "150 دانشجو با موفقیت به کمپین اضافه شدند",
 *   "insertedCount": 150
 * }
 * 
 * @example response (400) - عدم وجود campaign_id
 * {
 *   "success": false,
 *   "message": "campaign_id الزامی است"
 * }
 * 
 * @example response (500) - خطای سرور
 * {
 *   "success": false,
 *   "message": "خطا در ذخیره دانشجویان: خطای دیتابیس"
 * }
 */
router.post('/save-filtered-students', async (req, res) => {
    /**
     * اطلاعات دریافتی از کلاینت
     * @type {SaveFilteredStudentsRequest}
     */
    const { campaign_id, filters } = req.body;

    console.log("=".repeat(50));
    console.log("📥 ذخیره دانشجویان برای کمپین:", campaign_id);
    console.log("📥 فیلترها:", JSON.stringify(filters, null, 2));
    console.log("=".repeat(50));

    // اعتبارسنجی campaign_id
    if (!campaign_id) {
        return res.status(400).json({ 
            success: false, 
            message: 'campaign_id الزامی است' 
        });
    }

    /**
     * دریافت اتصال از استخر
     * @type {mysql.PoolConnection}
     */
    const connection = await db.getConnection();
    
    try {
        // شروع تراکنش
        await connection.beginTransaction();

        /**
         * ساخت کوئری داینامیک بر اساس فیلترها
         * @type {string}
         */
        let query = `SELECT * FROM students WHERE 1=1`;
        
        /**
         * پارامترهای کوئری
         */
        const queryParams = [];

        /**
         * تابع کمکی برای اضافه کردن شرط به کوئری
         * @function addFilter
         * @param {string} filterValue - مقدار فیلتر
         * @param {string} columnName - نام ستون در دیتابیس
         * @param {string} filterName - نام فیلتر برای لاگ
         */
        const addFilter = (filterValue, columnName, filterName) => {
            if (filterValue && 
                filterValue !== 'عدم انتخاب' && 
                filterValue !== '' && 
                filterValue !== null && 
                filterValue !== undefined) {
                query += ` AND ${columnName} = ?`;
                queryParams.push(filterValue);
                console.log(`✅ ${filterName}: ${filterValue}`);
            }
        };

        // اعمال فیلترها
        addFilter(filters.filter_mo, 'CenterName', 'مرکز');
        addFilter(filters.filter_level, 'ClassroomTitle', 'سطح');
        addFilter(filters.filter_j, 'Sex', 'جنسیت');
        addFilter(filters.filter_age, 'rade_seni', 'سن');
        addFilter(filters.filter_SemesterTitle, 'SemesterTitle', 'ترم');

        console.log("🔍 کوئری نهایی:", query);
        console.log("📊 پارامترها:", queryParams);

        /**
         * دریافت دانشجویان فیلتر شده
         */
        const [students] = await connection.query(query, queryParams);
        console.log(`✅ ${students.length} دانشجو پیدا شد`);

        /**
         * حذف رکوردهای قبلی این کمپین
         */
        await connection.query(
            "DELETE FROM student_campain WHERE campaign_id = ?", 
            [campaign_id]
        );
        console.log(`🗑️ رکوردهای قبلی کمپین ${campaign_id} حذف شد`);

        /**
         * درج رکوردهای جدید
         * @type {number}
         */
        let insertedCount = 0;

        if (students.length > 0) {
            /**
             * آماده‌سازی داده‌ها برای درج دسته‌ای
             */
            const studentCampainData = students.map(student => [
                student.StudentRegisterID,
                student.CenterName,
                student.ClassroomTitle,
                student.Sex,
                student.rade_seni,
                student.SemesterTitle,
                campaign_id
            ]);

            /**
             * درج دسته‌ای دانشجویان
             */
            const [result] = await connection.query(
                `INSERT INTO student_campain 
                (StudentRegisterID, CenterName, ClassroomTitle, Sex, rade_seni, SemesterTitle, campaign_id) 
                VALUES ?`,
                [studentCampainData]
            );
            
            insertedCount = result.affectedRows;
            console.log(`✅ ${insertedCount} رکورد جدید در student_campain ذخیره شد`);
        } else {
            console.log("⚠️ هیچ دانشجویی با این فیلترها پیدا نشد");
        }

        // تأیید تراکنش
        await connection.commit();

        // پاسخ موفقیت‌آمیز
        res.status(200).json({ 
            success: true, 
            message: `${students.length} دانشجو با موفقیت به کمپین اضافه شدند`,
            insertedCount: insertedCount
        });

    } catch (error) {
        // برگشت تراکنش در صورت خطا
        await connection.rollback();
        console.error('❌ خطا در ذخیره دانشجویان:', error);
        
        res.status(500).json({ 
            success: false, 
            message: 'خطا در ذخیره دانشجویان: ' + error.message
        });
    } finally {
        /**
         * آزادسازی اتصال
         * همیشه اجرا می‌شود
         */
        connection.release();
    }
});

/**
 * اکسپورت روتر برای استفاده در app.js
 * @exports router
 * @type {express.Router}
 * 
 * @see {@link module:routes/uploadExcel|آپلود فایل Excel}
 * @see {@link module:routes/save_campain|ذخیره کمپین}
 */
module.exports = router;