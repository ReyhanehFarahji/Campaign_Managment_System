/**
 * @fileoverview نسخه دمو سیستم زمان‌بندی (بدون نیاز به API واقعی)
 * @module scheduler.demo
 * @version 1.0.0
 */

require('dotenv').config();
const cron = require('node-cron');
const moment = require('moment-jalaali');
const db = require('./db.js');

moment.loadPersian({ usePersianDigits: true, dialect: 'persian-modern' });

// ==================== توابع کمکی زمان ====================

function getIranTime(date = new Date()) {
    const utcHours = date.getUTCHours();
    const utcMinutes = date.getUTCMinutes();
    const utcDate = date.getUTCDate();
    const utcMonth = date.getUTCMonth();
    const utcFullYear = date.getUTCFullYear();
    const utcSeconds = date.getUTCSeconds();
    
    let iranHours = utcHours + 3;
    let iranMinutes = utcMinutes + 30;
    let iranDate = utcDate;
    let iranMonth = utcMonth;
    let iranYear = utcFullYear;
    
    if (iranMinutes >= 60) {
        iranMinutes -= 60;
        iranHours += 1;
    }
    
    if (iranHours >= 24) {
        iranHours -= 24;
        iranDate += 1;
        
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

function getIranTimeMinusOneHour(date = new Date()) {
    const originalTime = getIranTime(date);
    originalTime.setHours(originalTime.getHours() - 1);
    return originalTime;
}

function formatIranDateTime(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

// ==================== شبیه‌سازی ارسال پیامک ====================

/**
 * شبیه‌ساز ارسال پیامک (نسخه دمو)
 * @function sendMockSMS
 * @param {string} receptor - شماره گیرنده
 * @param {string} message - متن پیام
 * @returns {Promise<Object>} نتیجه شبیه‌سازی شده
 */
function sendMockSMS(receptor, message) {
    return new Promise((resolve) => {
        // تأخیر تصادفی برای شبیه‌سازی واقعی
        const delay = Math.floor(Math.random() * 300) + 100;
        
        setTimeout(() => {
            // تولید شناسه پیام تصادفی
            const messageId = Math.floor(Math.random() * 1000000) + 100000;
            
            console.log(`   📱 [DEMO] ارسال شبیه‌سازی شده:`);
            console.log(`   📱 [DEMO] به شماره: ${receptor}`);
            console.log(`   📱 [DEMO] متن: "${message.substring(0, 50)}${message.length > 50 ? '...' : ''}"`);
            console.log(`   📱 [DEMO] شناسه: ${messageId}`);
            
            resolve({
                success: true,
                response: {
                    entries: [{
                        messageid: messageId,
                        status: 1,
                        statustext: 'شبیه‌سازی شده - Demo Mode'
                    }]
                }
            });
        }, delay);
    });
}

// ==================== ارسال گروهی ====================

async function sendMessageToStudents(campaign) {
    try {
        const [students] = await db.query(`
            SELECT 
                sc.StudentRegisterID,
                sc.CenterName,
                sc.ClassroomTitle,
                sc.Sex,
                sc.rade_seni,
                sc.SemesterTitle,
                s.FirstName,
                s.LastName,
                s.Mobile
            FROM student_campain sc
            LEFT JOIN students s ON sc.StudentRegisterID = s.StudentRegisterID
            WHERE sc.campaign_id = ?
        `, [campaign.campaign_id]);

        if (students.length === 0) {
            console.log(`⚠️ [DEMO] کمپین "${campaign.title}": دانشجویی یافت نشد`);
            return;
        }

        console.log(`\n${'='.repeat(50)}`);
        console.log(`📨 [DEMO] ارسال پیام برای کمپین: ${campaign.title}`);
        console.log(`📝 [DEMO] متن پیام: "${campaign.msg}"`);
        console.log(`👥 [DEMO] تعداد دانشجویان: ${students.length}`);
        console.log(`${'='.repeat(50)}`);

        let successCount = 0;
        let failCount = 0;

        // نمایش ۵ دانشجوی اول در کنسول
        console.log(`\n📋 [DEMO] نمونه دانشجویان هدف:`);
        students.slice(0, 5).forEach((student, index) => {
            console.log(`   ${index + 1}. ${student.FirstName || 'نامشخص'} ${student.LastName || ''} - ${student.Mobile || 'بدون شماره'}`);
        });
        if (students.length > 5) {
            console.log(`   ... و ${students.length - 5} دانشجوی دیگر`);
        }

        for (const student of students) {
            if (!student.Mobile || student.Mobile.trim() === '') {
                console.log(`   ⚠️ [DEMO] شماره موبایل برای ${student.FirstName || ''} ${student.LastName || ''} وجود ندارد`);
                failCount++;
                continue;
            }

            let mobile = student.Mobile.replace(/[^\d]/g, '');
            
            if (mobile.startsWith('98') && mobile.length === 12) {
                mobile = '0' + mobile.substring(2);
            } else if (mobile.startsWith('+98') && mobile.length === 13) {
                mobile = '0' + mobile.substring(3);
            } else if (mobile.length === 10 && mobile.startsWith('9')) {
                mobile = '0' + mobile;
            }

            if (!mobile.match(/^09\d{9}$/)) {
                console.log(`   ⚠️ [DEMO] فرمت شماره نامعتبر: ${mobile}`);
                failCount++;
                continue;
            }

            try {
                let messageText = String(campaign.msg || '');
                
                messageText = messageText
                    .replace(/{name}/g, student.FirstName || '')
                    .replace(/{family}/g, student.LastName || '')
                    .replace(/{نام}/g, student.FirstName || '')
                    .replace(/{نام‌خانوادگی}/g, student.LastName || '')
                    .replace(/\{.*?\}/g, '')
                    .replace(/\bnull\b|\bundefined\b/gi, '')
                    .replace(/\s+/g, ' ')
                    .trim();

                if (!messageText || messageText.length === 0) {
                    messageText = 'پیام جدید';
                }

                // استفاده از تابع شبیه‌سازی به جای API واقعی
                const result = await sendMockSMS(mobile, messageText);
                
                if (result.success) {
                    successCount++;
                }

                await new Promise(resolve => setTimeout(resolve, 500));
                
            } catch (smsError) {
                console.error(`   ❌ [DEMO] خطا:`, smsError.message);
                failCount++;
            }
        }

        console.log(`\n${'='.repeat(50)}`);
        console.log(`📊 [DEMO] نتایج: ✅ ${successCount} | ❌ ${failCount}`);
        console.log(`📊 [DEMO] حالت: شبیه‌سازی - هیچ پیامکی واقعاً ارسال نشد`);
        console.log(`${'='.repeat(50)}\n`);

        // ثبت لاگ
        const iranTime = getIranTimeMinusOneHour();
        const iranDateTime = formatIranDateTime(iranTime);
        const momentJalali = moment(iranTime);
        const jalaliDateTime = momentJalali.format('jYYYY/jMM/jDD HH:mm');

        await db.query(`
            INSERT INTO message_logs (campaign_id, sent_date, students_count, status, jalali_date)
            VALUES (?, ?, ?, ?, ?)
        `, [
            campaign.campaign_id, 
            iranDateTime, 
            students.length, 
            successCount > 0 ? 'sent' : 'failed',
            jalaliDateTime
        ]);

    } catch (error) {
        console.error(`❌ [DEMO] خطای کلی در ارسال کمپین:`, error);
    }
}

// ==================== بررسی زمان‌بندی ====================

async function checkScheduledCampaigns() {
    try {
        const iranNow = getIranTimeMinusOneHour();
        const now = moment(iranNow);
        
        const currentJalaliDay = now.jDate();
        const currentJalaliMonth = now.jMonth() + 1;
        const currentJalaliYear = now.jYear();
        const currentHour = iranNow.getHours();
        const currentMinute = iranNow.getMinutes();
        
        console.log(`\n🔍 [DEMO] بررسی زمان‌بندی در ${now.format('jYYYY/jMM/jDD - HH:mm')}`);
        
        let campaigns = [];
        const processedIds = new Set();
        
        // کمپین‌های تکرارشونده
        const [repeatCampaigns] = await db.query(`
            SELECT DISTINCT
                c.campaign_id, c.title, c.msg, c.date, c.repeatt,
                cm.month_number, cd.day_number
            FROM campains c
            JOIN campaign_months cm ON c.campaign_id = cm.campaign_id
            JOIN campaign_days cd ON cm.id = cd.month_id
            WHERE 
                cm.month_number = ?
                AND cd.day_number = ?
                AND (c.status = 'active' OR c.status IS NULL)
                AND (
                    c.last_sent_jalali IS NULL 
                    OR c.last_sent_jalali != ?
                )
        `, [currentJalaliMonth, currentJalaliDay, `${currentJalaliYear}/${currentJalaliMonth}/${currentJalaliDay}`]);
        
        for (const campaign of repeatCampaigns) {
            if (campaign.date && !processedIds.has(campaign.campaign_id)) {
                const startDate = moment(campaign.date);
                if (now.format('jYYYY/jMM/jDD') >= startDate.format('jYYYY/jMM/jDD')) {
                    const campaignDate = new Date(campaign.date);
                    let campaignHour = campaignDate.getHours() - 1;
                    if (campaignHour < 0) campaignHour += 24;
                    
                    if (campaignHour === currentHour && Math.abs(campaignDate.getMinutes() - currentMinute) <= 1) {
                        campaigns.push(campaign);
                        processedIds.add(campaign.campaign_id);
                    }
                }
            }
        }
        
        // کمپین‌های بدون تکرار
        const [singleCampaigns] = await db.query(`
            SELECT c.campaign_id, c.title, c.msg, c.date, c.repeatt
            FROM campains c
            WHERE 
                c.repeatt = 'none'
                AND (c.status = 'active' OR c.status IS NULL)
                AND DATE(c.date) = CURDATE()
                AND (
                    c.last_sent_jalali IS NULL 
                    OR c.last_sent_jalali != ?
                )
        `, [`${currentJalaliYear}/${currentJalaliMonth}/${currentJalaliDay}`]);
        
        for (const campaign of singleCampaigns) {
            if (campaign.date && !processedIds.has(campaign.campaign_id)) {
                const campaignDate = new Date(campaign.date);
                let campaignHour = campaignDate.getHours() - 1;
                if (campaignHour < 0) campaignHour += 24;
                
                if (campaignHour === currentHour && Math.abs(campaignDate.getMinutes() - currentMinute) <= 1) {
                    campaigns.push(campaign);
                    processedIds.add(campaign.campaign_id);
                }
            }
        }

        if (campaigns.length === 0) {
            console.log('⏰ [DEMO] هیچ کمپینی برای ارسال الان نیست');
            return;
        }

        console.log(`\n📋 [DEMO] ${campaigns.length} کمپین برای ارسال پیدا شد`);
        console.log(`📋 [DEMO] حالت: شبیه‌سازی - پیامک واقعی ارسال نمی‌شود\n`);
        
        const updateIrani = formatIranDateTime(iranNow);
        const updateJalali = `${currentJalaliYear}/${currentJalaliMonth}/${currentJalaliDay}`;
        
        for (const campaign of campaigns) {
            await sendMessageToStudents(campaign);
            
            await db.query(`
                UPDATE campains 
                SET last_sent_date = ?, last_sent_jalali = ?
                WHERE campaign_id = ?
            `, [updateIrani, updateJalali, campaign.campaign_id]);
        }

    } catch (error) {
        console.error('❌ [DEMO] خطا در بررسی زمان‌بندی:', error);
    }
}

// ==================== راه‌اندازی ====================

function startScheduler() {
    console.log('\n' + '='.repeat(50));
    console.log('🕒 سیستم زمان‌بندی دمو راه‌اندازی شد');
    console.log('📌 حالت: DEMO - پیامک واقعی ارسال نمی‌شود');
    console.log('📌 تمام ارسال‌ها شبیه‌سازی می‌شوند');
    console.log('='.repeat(50) + '\n');
    
    cron.schedule('* * * * *', () => {
        checkScheduledCampaigns();
    });
    
    console.log('🔍 [DEMO] اجرای تست اولیه...');
    setTimeout(() => checkScheduledCampaigns(), 2000);
}

module.exports = { startScheduler, checkScheduledCampaigns };