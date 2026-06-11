/**
 * @fileoverview منوی ناوبری اصلی برنامه
 * @module components/Menue
 * @requires react-router-dom
 * @requires ../style/mainstyle.css
 * @requires ../img/account.png
 * 
 * @description
 * منوی کناری برنامه که شامل:
 * - آیکون و نام کاربری
 * - لینک‌های ناوبری به صفحات اصلی (صفحه اصلی، ایجاد کمپین، مدیریت کمپین‌ها)
 * - نمایش وضعیت فعال بودن هر لینک
 */

import './style/mainstyle.css';
import accountimg from '../img/account.png';
import { NavLink } from 'react-router-dom';

/**
 * @typedef {Object} MenuItem
 * @property {string} path - مسیر لینک
 * @property {string} text - متن نمایشی
 */

/**
 * آیتم‌های منو
 * @constant {MenuItem[]}
 */
let menu_items_data = [
    { path: "/", text: "صفحه اصلی" },
    { path: "/importdata", text: "ایجاد کمپین" },
    { path: "/messages", text: "مدیریت کمپین ها" },
];

/**
 * @typedef {Object} MenueProps
 * @property {string} username - نام کاربری برای نمایش
 */

/**
 * منوی ناوبری
 * @component
 * @param {MenueProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @example
 * <Menue username="admin" />
 */
export default function Menue({username}) {
    return (
        <div className="menue">
            {/* آیکون کاربر */}
            <div className="user_img">
                <img src={accountimg} alt="account" />
            </div>

            {/* نام کاربری */}
            <div className="username">
                <p>{username}</p>
            </div>
            
            {/* لینک‌های ناوبری */}
            <ul>
                {menu_items_data.map((item, i) => (
                    <li key={i}>
                        <NavLink 
                            to={item.path} 
                            className={({ isActive }) => (isActive ? 'active' : 'inactive')}
                        >
                            {item.text}
                        </NavLink>
                        <hr />
                    </li>
                ))}
            </ul>
        </div>
    );
}