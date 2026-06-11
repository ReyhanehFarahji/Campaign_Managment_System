/**
 * @fileoverview بخش اصلی داشبورد - تغییر اطلاعات کاربری و لینک‌های دسترسی
 * @module components/homepage/Body
 * @requires react
 * @requires axios
 * @requires ./container_rigth
 * @requires ./Container_Left
 * @requires ../../style/mainstyle.css
 * @requires ../../style/homepage.css
 * @requires ../../img/logout.png
 * 
 * @description
 * این کامپوننت بدنه اصلی صفحه داشبورد را تشکیل می‌دهد و شامل:
 * - نمایش نام کاربری جاری
 * - فرم تغییر نام کاربری و رمز عبور
 * - دکمه خروج از حساب کاربری
 * - لینک‌های دسترسی به بخش‌های مدیریت کمپین و ایجاد کمپین
 */

import '../style/mainstyle.css';
import '../style/homepage.css';
import logout from './../../img/logout.png'
import Container_Rigth from './container_rigth'
import Container_Left from './Container_Left.jsx'
import { useState, useEffect } from "react";
import axios from 'axios';

/**
 * @typedef {Object} BodyProps
 * @property {string} username - نام کاربری فعلی
 * @property {Function} onLoginSuccess - تابع تغییر وضعیت ورود (false = خروج)
 * @property {Function} onUserDataChanged - تابع بازخوانی اطلاعات کاربر از سرور
 */

/**
 * بدنه اصلی داشبورد
 * @component
 * @param {BodyProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 * 
 * @example
 * <Body 
 *   username="admin"
 *   onLoginSuccess={(status) => setIsLoggedIn(status)}
 *   onUserDataChanged={() => refreshUserData()}
 * />
 */
export default function Body({username, onLoginSuccess, onUserDataChanged}) {

    // نام کاربری جدید در فرم
    const [usernamee, setUsernamee] = useState('');
    
    // رمز عبور جدید
    const [pass, setPass] = useState('');
    
    // تکرار رمز عبور برای تأیید
    const [repass, setRepass] = useState('');
    
    // همگام‌سازی نام کاربری فرم با مقدار دریافتی از والد
    useEffect(() => {
        setUsernamee(username);
    }, [username]);
    
    /**
     * بازنشانی فرم به مقادیر اولیه
     * @function enseraf
     * @returns {void}
     */
    const enseraf = () => {
        setUsernamee(username);
        setPass('');
        setRepass('');
    };
    
    /**
     * ذخیره تغییرات اطلاعات کاربری
     * @function savechange
     * @async
     * @returns {Promise<void>}
     * 
     * @description
     * ۱. اعتبارسنجی پر بودن فیلدها
     * ۲. بررسی تطابق رمز عبور و تکرار آن
     * ۳. ارسال درخواست PUT به سرور
     * ۴. اطلاع‌رسانی به والد برای بازخوانی داده‌ها
     * ۵. بازنشانی فرم
     */
    const savechange = async () => {
      // اعتبارسنجی فیلدهای خالی
      if (!usernamee || !pass) {
          alert('نام کاربری و رمز عبور باید پر شوند!');
          return;
      }
      
      // بررسی تطابق رمز و تکرار رمز
      if (pass !== repass) {
          alert('رمز عبور و تکرار آن یکسان نیستند!');
          return;
      }
  
      try {
          // ارسال درخواست تغییر اطلاعات به سرور
          const res = await axios.put('http://localhost:3001/api/change-user', {
              username: usernamee,
              password: pass,
          });
          
          if (res.data.success) {
              alert('با موفقیت تغییر یافت');
              // اطلاع به والد برای بازخوانی اطلاعات
              if (onUserDataChanged) {
                  await onUserDataChanged();
              }
              enseraf();
          } else {
              alert('خطا: ' + res.data.message);
          }
      } catch (err) {
          console.error(err);
          alert('خطا در ارتباط با سرور');
      }
  };

    /**
     * خروج از حساب کاربری
     * @function exit
     * @returns {void}
     */
    const exit = () => {
        onLoginSuccess(false);
    };

    return(
        <div className="mainbody">
            <div className="body">
                {/* هدر: نام کاربری و دکمه خروج */}
                <div className="header">
                    <div className="usernameh">
                        <p className='t'>نام کاربری : </p>
                        <p className="t2">{username}</p>
                    </div>
                    <button onClick={exit}>
                        <div className="exit">
                            <div className="t">خروج</div>
                            <img src={logout} alt="exit_img" width={30} />
                        </div>
                    </button>
                </div>

                {/* محتوای اصلی: دو ستونه */}
                <div className="maincontainer">
                    {/* ستون راست: فرم تغییر اطلاعات */}
                    <div className="cright">
                        <Container_Rigth 
                            title={'نام کاربری جدید:'} 
                            type={"text"} 
                            value={usernamee}  
                            onChange={e => setUsernamee(e.target.value)}  
                        />
                       
                        <Container_Rigth 
                            title={'رمز عبور جدید:'} 
                            type={"password"} 
                            value={pass}  
                            onChange={e => setPass(e.target.value)}  
                        />
                        
                        <Container_Rigth 
                            title={'تکرار رمز عبور:'} 
                            type={"password"} 
                            value={repass}  
                            onChange={e => setRepass(e.target.value)}  
                        />
                        
                        {/* دکمه‌های عملیات */}
                        <div className="bb">
                            <button onClick={savechange}>ذخیره تغییرات</button>
                            <button onClick={enseraf}>انصراف</button>
                        </div>
                    </div>

                    {/* ستون چپ: لینک‌های دسترسی */}
                    <div className="cleft">
                        <Container_Left title={'صفحه مدیریت کمپین ها'} path={"/messages"}/>
                        <Container_Left title={'صفحه ایجاد کمپین'} path={"/importdata"}/>
                    </div>
                </div>
            </div>
        </div>
    );
}