/**
 * @fileoverview منوی صفحه ورود - نمایش لوگو و نام سازمان
 * @module components/login_page/Menue
 * @requires ./login.css
 * 
 * @description
 * منوی تزئینی صفحه ورود که شامل:
 * - دو جفت shape گرافیکی در بالا و پایین

 * 
 * این کامپوننت صرفاً جنبه نمایشی دارد و هیچ عملکرد تعاملی ندارد.
 */

import './login.css'

/**
 * منوی صفحه ورود
 * @component
 * @returns {JSX.Element}
 * 
 * @description
 * ساختار منو:
 * ۱. shapetop: دو div تزئینی (shape1 و shape2) در بالای منو
 * ۲. txt: عنوان "سازمان آموزشگاه کامپیوتر" در مرکز
 * ۳. shapebotonm: دو div تزئینی (shape1 و shape2) در پایین منو
 * 
 * @example
 * // استفاده در LoginPage
 * <Menue />
 */
export default function Menue() {
    return (
        <>
            <div className="mymenue">
                {/* 
                 * اشکال تزئینی بالای منو
                 * شامل دو div با کلاس‌های shape1 و shape2
                 * که با CSS موقعیت‌دهی و استایل دهی می‌شوند
                 */}
                <div className="shapetop">
                    <div className="shape1"></div> 
                    <div className="shape2"></div> 
                </div>
                
                {/* 
                 * عنوان سازمان
                 * با تگ h2 و کلاس txt نمایش داده می‌شود
                 */}
                <div className="txt">
                    <h2>آموزشگاه کامپیوتر</h2>
                </div>
               
                {/* 
                 * اشکال تزئینی پایین منو
                 * مشابه بخش بالایی، قرینه شده
                 */}
                <div className="shapebotonm">
                    <div className="shape1"></div> 
                    <div className="shape2"></div> 
                </div>
            </div>
        </>
    )
}