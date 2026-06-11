/**
 * @fileoverview صفحه ورود به سیستم مدیریت کمپین
 * @module components/login_page/Body
 * @requires react
 * @requires axios
 * @requires ./login.css
 * @requires ../../img/login.png
 * 
 * @description
 * فرم ورود به سیستم که نام کاربری و رمز عبور را از کاربر دریافت می‌کند
 * و با مقایسه با اطلاعات ذخیره شده در دیتابیس، اجازه ورود می‌دهد.
 * 
 * فرآیند ورود:
 * ۱. اعتبارسنجی پر بودن فیلدها
 * ۲. دریافت اطلاعات کاربر از API
 * ۳. مقایسه با مقادیر وارد شده
 * ۴. نمایش پیام موفقیت یا خطا
 */

import { useState } from 'react';
import './login.css';
import login from './../../img/login.png';
import axios from 'axios';

/**
 * @typedef {Object} LoginBodyProps
 * @description پراپ‌های دریافتی از کامپوننت والد (LoginPage)
 * @property {Function} onLoginSuccess - تابع بازگشتی هنگام ورود موفق (پارامتر: true)
 */

/**
 * فرم ورود به سیستم
 * @component
 * @param {LoginBodyProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * شامل دو فیلد ورودی (نام کاربری و رمز عبور) و دکمه ورود.
 * اعتبارسنجی سمت کلاینت انجام می‌شود (بررسی خالی نبودن فیلدها).
 * 
 * @example
 * <Body onLoginSuccess={(status) => setIsLoggedIn(status)} />
 */
export default function Body({ onLoginSuccess }) { 
    /**
     * نام کاربری وارد شده توسط کاربر
     * @type {string}
     */
    const [username, setUsername] = useState('');
    
    /**
     * رمز عبور وارد شده توسط کاربر
     * @type {string}
     */
    const [pass, setPass] = useState('');

    /**
     * بررسی اعتبار کاربر و ورود به سیستم
     * @function check
     * @returns {void}
     * 
     * @description
     * مراحل انجام کار:
     * ۱. بررسی خالی نبودن فیلدهای نام کاربری و رمز عبور
     * ۲. دریافت اطلاعات کاربر از سرور (API: /api/get_username)
     * ۳. مقایسه نام کاربری و رمز عبور با مقادیر دیتابیس
     * ۴. در صورت تطابق: فراخوانی onLoginSuccess(true) برای ورود
     * ۵. در صورت عدم تطابق: نمایش پیام خطا
     */
    function check() {
        // اعتبارسنجی اولیه: فیلدها نباید خالی باشند
        if (!username.trim() || !pass.trim()) {
            alert('نام کاربری و رمز عبور را وارد کنید');
            return;
        }

        // دریافت اطلاعات کاربر از سرور برای مقایسه
        axios.get('http://localhost:3001/api/get_username')
            .then(res => {
                const dbUser = res.data.username;   // نام کاربری در دیتابیس
                const dbPass = res.data.password;   // رمز عبور در دیتابیس
                
                // مقایسه مقادیر وارد شده با دیتابیس
                if (username.trim() === dbUser && pass.trim() === dbPass) {
                    alert('خوش آمدید');
                    onLoginSuccess(true); // اطلاع به والد برای تغییر وضعیت به وارد شده
                } else {
                    alert('نام کاربری یا رمز عبور اشتباه است');
                }
            })
            .catch(err => {
                console.error(err);
                alert('خطا در ارتباط با سرور');
            });
    }

    return (
        <>
            <div className="mymainbody">
                <div className="mybody">
                   <div className="login">
                       {/* 
                        * فیلد نام کاربری
                        * شامل: آیکون کاربر، برچسب "نام کاربری"، input متنی
                        */}
                       <div className="namkarbary">
                           <img src={login} alt="login" />
                           <p>نام کاربری</p>
                           <input 
                               type="text" 
                               value={username} 
                               onChange={(e) => setUsername(e.target.value)} 
                           />
                       </div>
                       
                       {/* 
                        * فیلد رمز عبور
                        * شامل: برچسب "رمز عبور"، input از نوع password (نقاط مخفی)
                        */}
                       <div className="pass">
                           <p>رمز عبور</p>
                           <input 
                               type="password" 
                               value={pass} 
                               onChange={(e) => setPass(e.target.value)} 
                           />
                       </div>
                       
                       {/* دکمه ورود - با کلیک تابع check اجرا می‌شود */}
                       <button onClick={check}>ورود</button>
                   </div>
                </div>
            </div>
        </>
    )
}