/**
 * @fileovervie فیلد ورودی با برچسب برای فرم‌های سمت راست داشبورد
 * @module components/homepage/Container_Rigth
 * @requires ../../style/homepage.css
 * 
 * @description
 * یک کامپوننت controlled input که شامل برچسب (label)
 * و فیلد ورودی است. مناسب برای فرم‌های تغییر اطلاعات کاربری.
 */

import '../style/homepage.css';

/**
 * @typedef {Object} ContainerRightProps
 * @property {string} title - متن برچسب فیلد
 * @property {string} type - نوع فیلد ("text" | "password" | "email")
 * @property {string} value - مقدار فعلی فیلد (controlled)
 * @property {Function} onChange - تابع هندلر تغییر مقدار فیلد
 */

/**
 * فیلد ورودی فرم
 * @component
 * @param {ContainerRightProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @example
 * <Container_Rigth 
 *   title="نام کاربری جدید:" 
 *   type="text" 
 *   value={username} 
 *   onChange={(e) => setUsername(e.target.value)} 
 * />
 */
export default function Container_Rigth ({title, type, value, onChange}) {
    return(
        <div className="input">
            {/* برچسب فیلد */}
            <p>{title}</p>
            
            {/* کانتینر فیلد ورودی */}
            <div className="ii">
                 <input type={type} value={value} onChange={onChange}/>
            </div>
        </div>
    )
}