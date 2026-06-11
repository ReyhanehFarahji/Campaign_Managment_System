/**
 * @fileoverview کامپوننت اصلی برنامه مدیریت کمپین‌های تبلیغاتی
 * @module App
 * @version 1.0.0
 * @requires react
 * @requires react-router-dom
 * @requires axios
 * 
 * @description
 * این کامپوننت ریشه برنامه است و مسئولیت‌های زیر را بر عهده دارد:
 * - مدیریت وضعیت احراز هویت (ورود/خروج)
 * - دریافت و مدیریت لیست کمپین‌ها
 * - مسیریابی بین صفحات مختلف
 * - نمایش نوتیفیکیشن‌ها (Toast)
 */

import { useState, useEffect } from 'react';
import Homepage from "./components/homepage/homepage.jsx";
import LoginPage from "./components/login_page/login_page.jsx";
import ImportData from './components/import_data/import_data_page.jsx';
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Messages from './components/message_manager/message_manager_page.jsx';
import axios from 'axios';

/**
 * @typedef {Object} Campaign
 * @description ساختار داده‌های یک کمپین
 * @property {string} campaign_id - شناسه یکتای کمپین
 * @property {string} title - عنوان کمپین
 * @property {string} msg - متن پیام
 * @property {string} date - تاریخ ایجاد
 * @property {string} repeatt - الگوی تکرار
 * @property {string} status - وضعیت (active/inactive)
 * @property {Object} [scheduleSettings] - تنظیمات زمان‌بندی
 */

/**
 * @typedef {Object} CampaignData
 * @description داده‌های ارسالی برای ایجاد/ویرایش کمپین
 * @property {string} campaign_id - شناسه کمپین
 * @property {string} title - عنوان
 * @property {string} msg - متن پیام
 * @property {string} date - تاریخ
 * @property {string} repeatt - الگوی تکرار
 * @property {Object} scheduleSettings - تنظیمات زمان‌بندی
 */

/**
 * @typedef {Object} Notification
 * @description ساختار نوتیفیکیشن
 * @property {boolean} show - نمایش یا عدم نمایش
 * @property {string} type - نوع ("success" | "error")
 * @property {string} message - متن پیام
 */

/**
 * @typedef {Object} UserCredentials
 * @description اطلاعات کاربری
 * @property {string} username - نام کاربری
 * @property {string} password - رمز عبور
 */

/**
 * کامپوننت اصلی اپلیکیشن
 * @component
 * @returns {JSX.Element} درخت کامپوننت‌های React
 * 
 * @example
 * // استفاده در index.js
 * import App from './App';
 * ReactDOM.render(<App />, document.getElementById('root'));
 */
function App() {
    /**
     * وضعیت ورود کاربر به سیستم
     * true: کاربر وارد شده | false: کاربر خارج است
     */
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    
    /**
     * نام کاربری ادمین که از سرور دریافت می‌شود
     */
    const [username, setUsername] = useState('');
    
    /**
     * رمز عبور ادمین که از سرور دریافت می‌شود
     */
    const [password, setpassword] = useState('');
    
    /**
     * لیست تمام کمپین‌های موجود در سیستم
     */
    const [campaignList, setCampaignList] = useState([]);
    
    /**
     * وضعیت بارگذاری اولیه برنامه
     * true: در حال دریافت اطلاعات | false: آماده نمایش
     */
    const [loading, setLoading] = useState(true);
    
    /**
     * وضعیت نوتیفیکیشن Toast برای نمایش پیام‌های موفقیت و خطا
     * show: نمایش/مخفی | type: success/error | message: متن پیام
     */
    const [notification, setNotification] = useState({
        show: false,
        type: "",
        message: ""
    });

    /**
     * مدیریت وضعیت ورود کاربر
     * @function handleLoginStatus
     * @param {boolean} status - وضعیت جدید ورود (true = وارد شده)
     * @returns {void}
     */
    const handleLoginStatus = (status) => {
        setIsLoggedIn(status);
    };

    /**
     * نمایش نوتیفیکیشن Toast به کاربر
     * @function showToast
     * @param {string} message - متن پیام نمایشی
     * @param {'success'|'error'} type - نوع نوتیفیکیشن (سبز یا قرمز)
     * @returns {void}
     * 
     * @description
     * نوتیفیکیشن به صورت خودکار پس از ۴ ثانیه بسته می‌شود
     */
    const showToast = (message, type) => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: "", type: "" });
        }, 4000);
    };

    /**
     * دریافت نام کاربری و رمز عبور از سرور
     * @function fetchUsername
     * @async
     * @returns {Promise<void>}
     * 
     * @description
     * در اولین بارگذاری برنامه، اطلاعات کاربری ادمین را از API دریافت می‌کند.
     * پس از اتمام (موفق یا ناموفق)، loading را false می‌کند تا صفحه اصلی نمایش داده شود.
     */
    const fetchUsername = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/get_username');
            console.log("✅ یوزرنیم دریافت شد:", response.data);
            setUsername(response.data.username);
            setpassword(response.data.password);
        } catch (error) {
            console.error('Error fetching username/password:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * بازنشانی و دریافت مجدد اطلاعات کاربری
     * @function refreshUserData
     * @async
     * @returns {Promise<void>}
     * @description بعد از تغییر رمز عبور توسط کاربر، اطلاعات را دوباره از سرور می‌گیرد
     */
    const refreshUserData = async () => {
        await fetchUsername();
    };

    /**
     * دریافت لیست همه کمپین‌ها از سرور
     * @function fetchCampaigns
     * @async
     * @returns {Promise<void>}
     * 
     * @description
     * پس از ورود موفق کاربر، لیست تمام کمپین‌ها را از API دریافت می‌کند.
     * در صورت بروز خطا، نوتیفیکیشن خطا به کاربر نمایش می‌دهد.
     */
    const fetchCampaigns = async () => {
        try {
            const response = await axios.get('http://localhost:3001/api/campaigns');
            setCampaignList(response.data);
            console.log("📋 Campaigns loaded:", response.data);
        } catch (error) {
            console.error('Error fetching campaigns:', error);
            showToast("خطا در دریافت لیست کمپین‌ها", "error");
        }
    };

    /**
     * دریافت اطلاعات کاربری در اولین بارگذاری برنامه
     * فقط یکبار هنگام mount اجرا می‌شود
     */
    useEffect(() => {
        fetchUsername();
    }, []);

    /**
     * دریافت لیست کمپین‌ها بلافاصله پس از ورود موفق کاربر
     * هر بار که isLoggedIn تغییر کند اجرا می‌شود
     */
    useEffect(() => {
        if (isLoggedIn) {
            fetchCampaigns();
        }
    }, [isLoggedIn]);

    /**
     * ایجاد کمپین جدید در سیستم
     * @function addCampaign
     * @async
     * @param {CampaignData} campaignData - داده‌های کامل کمپین جدید شامل عنوان، متن، فیلترها و زمان‌بندی
     * @returns {Promise<boolean>} true در صورت موفقیت | false در صورت شکست
     * 
     * @description
     * ۱. کمپین جدید را در سرور ذخیره می‌کند
     * ۲. در صورت موفقیت، لیست کمپین‌ها را به‌روزرسانی می‌کند
     * 
     * @example
     * const success = await addCampaign({
     *   campaign_id: 'uuid-123',
     *   title: 'کمپین جدید',
     *   msg: 'متن پیام',
     *   date: '2024-01-01',
     *   repeatt: 'custom',
     *   scheduleSettings: { "1": [1, 15] }
     * });
     */
    const addCampaign = async (campaignData) => {
        try {
            const response = await axios.post('http://localhost:3001/api/save-data', campaignData);
            if (response.status === 201 || response.status === 200) {
                await fetchCampaigns();
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error adding campaign:', error);
            return false;
        }
    };

    /**
     * ویرایش کمپین موجود و اعمال فیلترهای جدید
     * @function updateCampaign
     * @async
     * @param {string} campaignId - شناسه یکتای کمپین مورد نظر
     * @param {CampaignData} campaignData - داده‌های جدید کمپین
     * @returns {Promise<boolean>} true در صورت موفقیت | false در صورت شکست
     * 
     * @description
     * مراحل انجام کار:
     * ۱. به‌روزرسانی اطلاعات کمپین در سرور
     * ۲. بازخوانی لیست کمپین‌ها
     * ۳. جمع‌آوری فیلترهای غیرخالی
     * ۴. اعمال فیلترهای جدید روی دانشجویان
     */
    const updateCampaign = async (campaignId, campaignData) => {
        try {
            const response = await axios.put(`http://localhost:3001/api/campaigns/${campaignId}`, campaignData);
            if (response.status === 200) {
                await fetchCampaigns();
                
                /**
                 * جمع‌آوری فیلترهای غیرخالی برای ارسال به سرور
                 * فقط فیلترهایی که مقدار معتبر دارند ارسال می‌شوند
                 */
                const filtersToSend = {};
                
                if (campaignData.filter_mo && campaignData.filter_mo !== '') {
                    filtersToSend.filter_mo = campaignData.filter_mo;
                }
                if (campaignData.filter_level && campaignData.filter_level !== '') {
                    filtersToSend.filter_level = campaignData.filter_level;
                }
                if (campaignData.filter_j && campaignData.filter_j !== '') {
                    filtersToSend.filter_j = campaignData.filter_j;
                }
                if (campaignData.filter_age && campaignData.filter_age !== '') {
                    filtersToSend.filter_age = campaignData.filter_age;
                }
                if (campaignData.filter_SemesterTitle && campaignData.filter_SemesterTitle !== '') {
                    filtersToSend.filter_SemesterTitle = campaignData.filter_SemesterTitle;
                }
                
                /**
                 * اعمال فیلترهای جدید روی دانشجویان کمپین
                 * این کار باعث می‌شود لیست دانشجویان مشمول کمپین به‌روز شود
                 */
                await axios.post('http://localhost:3001/api/save-filtered-students', {
                    campaign_id: campaignId,
                    filters: filtersToSend
                });
                
                return true;
            }
            return false;
        } catch (error) {
            console.error('Error updating campaign:', error);
            return false;
        }
    };

    /**
     * حذف کمپین از سیستم
     * @function deleteCampaign
     * @async
     * @param {string} campaignId - شناسه یکتای کمپین جهت حذف
     * @returns {Promise<void>}
     * 
     * @description
     * مراحل حذف کمپین:
     * ۱. نمایش پیام تأیید به کاربر (window.confirm)
     * ۲. در صورت تأیید، ارسال درخواست حذف به سرور
     * ۳. به‌روزرسانی لیست کمپین‌ها
     * ۴. نمایش نوتیفیکیشن موفقیت یا خطا
     */
    const deleteCampaign = async (campaignId) => {
        const confirmation = window.confirm('آیا مطمئن هستید که می‌خواهید این کمپین را حذف کنید؟');
        if (!confirmation) return;

        try {
            const response = await axios.delete(`http://localhost:3001/api/campaigns/${campaignId}`);
            console.log('Campaign deleted successfully:', response.data);
            showToast("کمپین با موفقیت حذف شد", "success");
            await fetchCampaigns();
        } catch (error) {
            console.error('Error deleting campaign from DB:', error);
            showToast("خطا در حذف کمپین", "error");
        }
    };

    return (
        <>
            {/* 
             * نوتیفیکیشن Toast شناور
             * در بالای صفحه نمایش داده می‌شود و پیام‌های موفقیت (سبز) یا خطا (قرمز) را نشان می‌دهد
             */}
            {notification.show && (
                <div className={`toast-notification ${notification.type === 'error' ? 'toast-error' : 'toast-success'}`}>
                    {notification.type === 'error' ? '⚠️' : '✅'}
                    {notification.message}
                </div>
            )}
            
            {/* 
             * صفحه بارگذاری اولیه
             * قبل از دریافت اطلاعات کاربر از سرور نمایش داده می‌شود
             * پس از اتمام درخواست (موفق یا ناموفق)، محتوای اصلی جایگزین می‌شود
             */}
            {loading ? (
                <div style={{ 
                    display: 'flex', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    height: '100vh',
                    fontSize: '24px',
                    fontFamily: 'tahoma',
                    direction: 'rtl'
                }}>
                    ⏳ در حال بارگذاری...
                </div>
            ) : (
                /**
                 * مسیریابی اصلی برنامه با React Router
                 * شامل سه مسیر اصلی:
                 * ۱. "/" - صفحه خانه (داشبورد)
                 * ۲. "/importdata" - صفحه ایجاد و ویرایش کمپین
                 * ۳. "/messages" - صفحه مدیریت و مشاهده کمپین‌ها
                 * 
                 * در صورت عدم ورود، همه مسیرها به صفحه لاگین هدایت می‌شوند
                 */
                <BrowserRouter>
                    <Routes>
                        {/* 
                         * مسیر اصلی - صفحه خانه (داشبورد)
                         * در صورت ورود: نمایش پنل کاربری با نام کاربری
                         * در غیر این صورت: نمایش صفحه ورود
                         */}
                        <Route 
                            path="/" 
                            element={
                                isLoggedIn ? 
                                <Homepage 
                                    username={username} 
                                    onLoginSuccess={handleLoginStatus} 
                                    onUserDataChanged={refreshUserData} 
                                /> : 
                                <LoginPage onLoginSuccess={handleLoginStatus} />
                            } 
                        />
                        
                        {/* 
                         * مسیر ایجاد و ویرایش کمپین
                         * شامل آپلود Excel، تنظیم فیلترها و زمان‌بندی
                         */}
                        <Route 
                            path="/importdata" 
                            element={
                                isLoggedIn ? 
                                <ImportData 
                                    username={username} 
                                    addCampaign={addCampaign} 
                                    updateCampaign={updateCampaign}
                                /> : 
                                <LoginPage onLoginSuccess={handleLoginStatus} />
                            } 
                        />
                        
                        {/* 
                         * مسیر مدیریت کمپین‌ها
                         * نمایش لیست کمپین‌ها با قابلیت حذف و ویرایش
                         */}
                        <Route 
                            path="/messages" 
                            element={
                                isLoggedIn ? 
                                <Messages 
                                    username={username} 
                                    campain={campaignList} 
                                    deleteCampaign={deleteCampaign}
                                /> : 
                                <LoginPage onLoginSuccess={handleLoginStatus} />
                            } 
                        />
                    </Routes>
                </BrowserRouter>
            )}
        </>
    );
}

/**
 * اکسپورت کامپوننت اصلی برنامه
 * @exports App
 * @default
 */
export default App;