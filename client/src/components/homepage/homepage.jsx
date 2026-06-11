/**
 * @fileoverview صفحه اصلی برنامه پس از ورود کاربر
 * @module components/homepage/Homepage
 * @requires ../menue
 * @requires ./Body
 * @requires ../../style/mainstyle.css
 * 
 * @description
 * صفحه اصلی داشبورد که پس از ورود موفق نمایش داده می‌شود.
 * شامل دو بخش اصلی: محتوای مرکزی (Body) و منوی کناری (Menue)
 */

import Menue from "../menue.jsx";
import Body from "./Body.jsx";
import '../style/mainstyle.css';

/**
 * @typedef {Object} HomepageProps
 * @property {string} username - نام کاربری جاری
 * @property {Function} onLoginSuccess - تابع تغییر وضعیت ورود (برای خروج)
 * @property {Function} onUserDataChanged - تابع اطلاع‌رسانی تغییر اطلاعات کاربر
 */

/**
 * صفحه اصلی داشبورد
 * @component
 * @param {HomepageProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @example
 * <Homepage 
 *   username="admin"
 *   onLoginSuccess={(status) => setIsLoggedIn(status)}
 *   onUserDataChanged={() => refreshUserData()}
 * />
 */
export default function Homepage({username, onLoginSuccess, onUserDataChanged}) {
    return(
        <div className="mycontainer">
            {/* 
             * محتوای اصلی صفحه
             * شامل فرم تغییر اطلاعات کاربری و لینک‌های دسترسی
             */}
            <Body 
                username={username} 
                onLoginSuccess={onLoginSuccess} 
                onUserDataChanged={onUserDataChanged}
            />
            
            {/* 
             * منوی ناوبری
             * لینک‌های دسترسی به بخش‌های مختلف برنامه
             */}
            <Menue username={username} />
        </div>
    );
}