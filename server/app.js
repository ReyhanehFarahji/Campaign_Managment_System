/**
 * @fileoverview سرویس اصلی مدیریت کمپین‌های تبلیغاتی
 * @version 1.0.0
 * @author [reyhaneh_farahji]
 */

require('dotenv').config();
const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const uploadExcelRoute = require('./routes/uploadExcel.js');
const filterExcelRoute = require('./routes/excelfilter.js');
const getstudent_campain = require('./routes/getstudentCampain.js');
const getfilters = require('./routes/getfilters.js');
const saveCampain = require('./routes/save_campain.js');
const scheduleSettings = require('./routes/schedule_setting.js');
const getallcampain = require('./routes/getallcampain.js');
const deleteCampain = require('./routes/delete_cmpn.js');
const updateCampain = require('./routes/update_cmpn.js');
const getUserPass = require('./routes/get_user_pass.js');
const changeUserPass = require('./routes/change_user_pass.js');
const notificationsRoute = require('./routes/notification.js');
const timeRoutes = require('./routes/times.js');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', timeRoutes);
app.use('/api', notificationsRoute);
app.use(express.static('public'));
app.use('/api', uploadExcelRoute);
app.use('/api', filterExcelRoute);
app.use('/api', getstudent_campain);
app.use('/api', getfilters);
app.use('/api', saveCampain);
app.use('/api', scheduleSettings);
app.use('/api', getallcampain);
app.use('/api', deleteCampain);
app.use('/api', updateCampain);
app.use('/api', getUserPass);
app.use('/api', changeUserPass);

// ----------------- SCHEDULER (Demo/Real) -----------------

/**
 * انتخاب ماژول زمان‌بندی بر اساس متغیر محیطی DEMO_MODE
 * - DEMO_MODE=true → نسخه شبیه‌سازی شده (بدون نیاز به کاوه‌نگار)
 * - DEMO_MODE=false یا undefined → نسخه واقعی (نیاز به API Key کاوه‌نگار)
 */
let startScheduler;

if (process.env.DEMO_MODE === 'true') {
    const schedulerDemo = require('./scheduler.demo.js');
    startScheduler = schedulerDemo.startScheduler;
} else {
    try {
        const schedulerReal = require('./scheduler.js');
        startScheduler = schedulerReal.startScheduler;
    } catch (error) {
        console.warn('⚠️ فایل scheduler.js یافت نشد، استفاده از نسخه دمو');
        const schedulerDemo = require('./scheduler.demo.js');
        startScheduler = schedulerDemo.startScheduler;
    }
}

// ----------------- DATABASE POOL -----------------

/**
 * اتصال پایگاه داده MySQL
 * @constant {mysql.Pool}
 */
const db = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'campain',
    timezone: '+03:30',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

// ----------------- API ENDPOINTS -----------------

/**
 * دریافت جزئیات کامل زمان‌بندی کمپین‌ها
 * @name GET /api/test-schedule-detail
 */
app.get('/api/test-schedule-detail', async (req, res) => {
    try {
        const moment = require('moment-jalaali');
        moment.loadPersian();
        
        const now = moment();
        const currentJalaliDay = now.jDate();
        const currentJalaliMonth = now.jMonth() + 1;
        const currentJalaliYear = now.jYear();
        
        // همه کمپین‌ها
        const [allCampaigns] = await db.query(`
            SELECT campaign_id, title, msg, date, repeatt, status, last_sent_jalali
            FROM campains ORDER BY date DESC
        `);
        
        // کمپین‌های امروز
        const [todayCampaigns] = await db.query(`
            SELECT DISTINCT c.campaign_id, c.title, cm.month_number, cd.day_number
            FROM campains c
            JOIN campaign_months cm ON c.campaign_id = cm.campaign_id
            JOIN campaign_days cd ON cm.id = cd.month_id
            WHERE cm.month_number = ? AND cd.day_number = ? AND c.status = 'active'
        `, [currentJalaliMonth, currentJalaliDay]);
        
        // جزئیات تکرار
        const details = [];
        for (const c of allCampaigns) {
            const [months] = await db.query(
                'SELECT month_number FROM campaign_months WHERE campaign_id = ?',
                [c.campaign_id]
            );
            const [days] = await db.query(
                `SELECT cd.day_number FROM campaign_days cd 
                 JOIN campaign_months cm ON cd.month_id = cm.id 
                 WHERE cm.campaign_id = ?`,
                [c.campaign_id]
            );
            details.push({
                ...c,
                months: months.map(m => m.month_number),
                days: days.map(d => d.day_number)
            });
        }
        
        // لاگ‌ها
        const [logs] = await db.query(
            'SELECT * FROM message_logs ORDER BY sent_date DESC LIMIT 10'
        );
        
        res.json({
            today: {
                jalali: `${currentJalaliYear}/${currentJalaliMonth}/${currentJalaliDay}`,
                day: currentJalaliDay,
                month: currentJalaliMonth
            },
            campaigns_today: todayCampaigns,
            all_campaigns: details,
            logs: logs
        });
    } catch (error) {
        res.json({ error: error.message });
    }
});

/**
 * دریافت زمان فعلی سرور
 * @name GET /api/server-time
 */
app.get('/api/server-time', (req, res) => {
    const now = new Date();
    const moment = require('moment-jalaali');
    moment.loadPersian();
    const jalaliNow = moment();
    
    res.json({
        timestamp: now.getTime(),
        iso: now.toISOString(),
        jalali: jalaliNow.format('jYYYY/jMM/jDD HH:mm:ss'),
        hours: now.getHours(),
        minutes: now.getMinutes()
    });
});

// ----------------- START SERVER -----------------

/**
 * راه‌اندازی سرور Express
 */
app.listen(port, () => {
    console.log('\n' + '='.repeat(50));
    console.log('🚀 سرویس مدیریت کمپین‌های تبلیغاتی');
    console.log('='.repeat(50));
    console.log(`📡 آدرس: http://localhost:${port}`);
    console.log(`🗄️  دیتابیس: ${process.env.DB_NAME || 'campain'}`);
    
    const isDemo = process.env.DEMO_MODE === 'true';
    console.log(`📱 حالت پیامکی: ${isDemo ? '🟢 دمو (شبیه‌سازی)' : '🔴 واقعی (کاوه‌نگار)'}`);
    
    if (isDemo) {
        console.log('💡 راهنما: پیامک‌ها شبیه‌سازی می‌شوند. برای ارسال واقعی، DEMO_MODE=false کنید.');
    }
    
    console.log('='.repeat(50) + '\n');
    
    startScheduler();
});