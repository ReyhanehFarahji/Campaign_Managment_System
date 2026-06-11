/**
 * @fileoverview دکمه لینک‌دار برای ناوبری بین صفحات
 * @module components/homepage/Container_Left
 * @requires react-router-dom
 * @requires ../../style/homepage.css
 * @requires ../../img/fl.png
 * 
 * @description
 * یک دکمه قابل کلیک که با استفاده از React Router،
 * کاربر را بدون رفرش صفحه به مسیر مشخص هدایت می‌کند.
 */

import { Link } from 'react-router-dom';
import '../style/homepage.css';
import fl from './../../img/fl.png'

/**
 * @typedef {Object} ContainerLeftProps
 * @property {string} title - عنوان نمایشی روی دکمه
 * @property {string} path - مسیر مقصد ناوبری (مثال: "/messages")
 */

/**
 * دکمه لینک‌دار ناوبری
 * @component
 * @param {ContainerLeftProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @example
 * <Container_Left title="صفحه مدیریت کمپین ها" path="/messages" />
 * <Container_Left title="صفحه ایجاد کمپین" path="/importdata" />
 */
export default function Container_Left ({title, path}) {
    return(
        <Link to={path}>
            <div className="bu">
                <p>{title}</p>
                <img src={fl} alt="arrow" />
            </div>
        </Link>
    )
}