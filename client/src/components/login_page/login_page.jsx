/**
 * @fileoverview صفحه ورود به سیستم
 * @module components/login_page/LoginPage
 * @requires ./menu
 * @requires ./body
 * @requires ../../style/mainstyle.css
 * 
 * @description
 * صفحه لاگین برنامه که از دو بخش تشکیل شده:
 * - فرم ورود (Body): دریافت نام کاربری و رمز عبور از کاربر
 * - منوی تزئینی (Menue): نمایش نام سازمان و اشکال گرافیکی
 * 
 * این صفحه برای کاربرانی که وارد نشده‌اند نمایش داده می‌شود.
 */

import Menue from "./menu.jsx";
import Body from "./body.jsx";
import '../style/mainstyle.css';

/**
 * @typedef {Object} LoginPageProps
 * @description پراپ‌های دریافتی از کامپوننت App
 * @property {Function} onLoginSuccess - تابع بازگشتی هنگام ورود موفق (پارامتر: true)
 * @property {string} [uname] - نام کاربری پیش‌فرض (اختیاری)
 * @property {string} [password] - رمز عبور پیش‌فرض (اختیاری)
 */

/**
 * صفحه ورود به سیستم
 * @component
 * @param {LoginPageProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * چیدمان صفحه با کلاس mycontainer (flex):
 * - سمت راست: فرم ورود (Body)
 * - سمت چپ: منوی تزئینی (Menue) با نام سازمان
 * 
 * @example
 * // استفاده در App.jsx برای مسیرهای محافظت شده
 * <LoginPage onLoginSuccess={(status) => setIsLoggedIn(status)} />
 */
export default function LoginPage({ onLoginSuccess, uname, password }) {
    return (
        <>
            <div className="mycontainer">
                {/* 
                 * فرم ورود به سیستم
                 * شامل فیلدهای نام کاربری، رمز عبور و دکمه ورود
                 * در صورت موفقیت، onLoginSuccess(true) فراخوانی می‌شود
                 */}
                <Body 
                    onLoginSuccess={onLoginSuccess} 
                    uname={uname} 
                    password={password} 
                />
                
                {/* 
                 * منوی کناری صفحه ورود

                 * و اشکال گرافیکی تزئینی
                 */}
                <Menue />
            </div>
        </>
    )
}