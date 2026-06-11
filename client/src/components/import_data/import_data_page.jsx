/**
 * @fileoverview صفحه ورود و مدیریت داده‌های کمپین
 * @module components/import_data/ImportDataPage
 * @requires ../menue
 * @requires ./body
 * @requires ../../style/mainstyle.css
 * 
 * @description
 * صفحه اصلی بخش Import Data که شامل دو بخش است:
 * - بدنه اصلی (Body): فرم ایجاد/ویرایش کمپین، تنظیم فیلترها، زمان‌بندی و آپلود Excel
 * - منوی ناوبری (Menue): لینک‌های دسترسی به سایر صفحات برنامه
 * 
 * این صفحه از طریق مسیر "/importdata" در دسترس است و فقط کاربران وارد شده می‌توانند آن را ببینند.
 */

import Menue from "../menue.jsx";
import '../style/mainstyle.css';
import Body from "./body.jsx";

/**
 * @typedef {Object} ImportDataProps
 * @description پراپ‌های دریافتی از کامپوننت والد (App)
 * @property {string} username - نام کاربری فعلی برای نمایش در منو
 * @property {Function} addCampaign - تابع ایجاد کمپین جدید (دریافتی از App)
 * @property {Function} updateCampaign - تابع ویرایش کمپین موجود (دریافتی از App)
 */

/**
 * صفحه Import Data (ایجاد و مدیریت کمپین)
 * @component
 * @param {ImportDataProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @description
 * ساختار صفحه:
 * - mycontainer: کانتینر اصلی با چیدمان flex
 * - Body: بخش اصلی شامل فیلترها، فرم کمپین، زمان‌بندی و آپلود
 * - Menue: منوی کناری با نام کاربری و لینک‌های ناوبری
 * 
 * @example
 * <ImportData 
 *   username="admin"
 *   addCampaign={addCampaign}
 *   updateCampaign={updateCampaign}
 * />
 */
export default function ImportData({username, addCampaign, updateCampaign}) {
    return (
        <>
            <div className="mycontainer"> 
                {/* 
                 * بدنه اصلی صفحه
                 * شامل: آپلود Excel، فیلتر دانشجویان، فرم عنوان/متن،
                 * زمان‌بندی ارسال و دکمه ایجاد/ویرایش کمپین
                 */}
                <Body addCampaign={addCampaign} updateCampaign={updateCampaign}/>
                
                {/* 
                 * منوی ناوبری کناری
                 * نمایش نام کاربری و لینک‌های: صفحه اصلی، ایجاد کمپین، مدیریت کمپین‌ها
                 */}
                <Menue username={username}/>
            </div>
        </>
    )
}