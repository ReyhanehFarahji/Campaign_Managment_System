/**
 * @fileoverview صفحه ایجاد و ویرایش کمپین‌های تبلیغاتی
 * @module components/import_data/Body
 * @version 1.0.0
 * @requires react
 * @requires react-router-dom
 * @requires axios
 * @requires react-multi-date-picker
 * @requires uuid
 * @requires ./filter
 * @requires ./repeatcomponenet
 * @requires ./excel
 * @requires ../report/report_page
 * 
 * @description
 * این کامپوننت صفحه اصلی مدیریت کمپین‌ها است و امکانات زیر را فراهم می‌کند:
 * - ایجاد کمپین جدید با UUID خودکار
 * - ویرایش کمپین موجود (دریافت داده از مسیر)
 * - تنظیم فیلترهای دانشجویان
 * - زمان‌بندی ارسال (تاریخ شمسی + ساعت)
 * - تنظیم تکرار ارسال
 * - آپلود فایل Excel
 * - مشاهده گزارش ارسال
 */

import '../style/mainstyle.css';
import './importdata.css';
import './scheduler.css';
import axios from 'axios';
import { useState } from "react";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persian_fa from "react-date-object/locales/persian_fa";
import calender from './../../img/calender.png';
import FilterComponnent from './filter.jsx';
import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import Report from '../report/report_page.jsx';
import CustomRepeatSelector from './repeatcomponenet.jsx';
import { v4 as uuidv4 } from 'uuid';
import ExcelUploader from './excel.jsx';

/**
 * @typedef {Object} CampaignFilters
 * @description فیلترهای قابل اعمال روی دانشجویان
 * @property {string} filter_mo - فیلتر مرکز/موسسه
 * @property {string} filter_level - فیلتر سطح/کلاس
 * @property {string} filter_j - فیلتر جنسیت
 * @property {string} filter_age - فیلتر رده سنی
 * @property {string} filter_SemesterTitle - فیلتر ترم تحصیلی
 */

/**
 * @typedef {Object} BodyProps
 * @property {Function} addCampaign - تابع ایجاد کمپین جدید
 * @property {Function} updateCampaign - تابع ویرایش کمپین
 */

/**
 * صفحه ایجاد و ویرایش کمپین
 * @component
 * @param {BodyProps} props - پراپ‌های کامپوننت
 * @returns {JSX.Element}
 */
export default function Body({ addCampaign, updateCampaign }) {
    const [reportKey, setReportKey] = useState(Date.now());
    const [notification, setNotification] = useState({ show: false, type: "", message: "" });
    const [updatePage, setUpdatepage] = useState(false);
    const location = useLocation();
    const editData = location.state;
    const [showSchedule, setShowSchedule] = useState(false);
    const [isSetDate, setisSetDate] = useState(false);
    
    const [filters, setFilters] = useState({
        filter_mo: 'عدم انتخاب',
        filter_level: 'عدم انتخاب',
        filter_j: 'عدم انتخاب',
        filter_age: 'عدم انتخاب',
        filter_SemesterTitle: 'عدم انتخاب',
    });
    
    const [filterKey, setFilterKey] = useState(0);
    const [scheduleSettings, setScheduleSettings] = useState({});
    const [schedule, setSchedule] = useState({
        date: new Date(),
        repeatt: "none",
    });
    const [title, setTitle] = useState('');
    const [msg, setMsg] = useState('');
    const [uuid, setUuid] = useState('');

    /**
     * نمایش نوتیفیکیشن Toast
     * @param {string} message - متن پیام
     * @param {'success'|'error'} type - نوع نوتیفیکیشن
     */
    const showToast = (message, type) => {
        setNotification({ show: true, message, type });
        setTimeout(() => {
            setNotification({ show: false, message: "", type: "" });
        }, 4000);
    };

    /**
     * به‌روزرسانی فیلترها از کامپوننت فرزند
     * @param {Object} newFilters - فیلترهای جدید
     */
    const setfilterhandler = (newFilters) => {
        setFilters(newFilters);
    };

    /**
     * به‌روزرسانی تنظیمات زمان‌بندی
     * @param {Object} newSettings - تنظیمات جدید
     */
    const handleSettingsChange = (newSettings) => {
        setScheduleSettings(newSettings);
    };

    /**
     * فرمت تاریخ برای MySQL
     * @param {Date} dateObject - تاریخ ورودی
     * @returns {string} تاریخ فرمت شده (YYYY-MM-DD HH:mm:ss)
     */
    function formatDateTimeForMySQL(dateObject) {
        if (!dateObject || !(dateObject instanceof Date) || isNaN(dateObject.getTime())) {
            dateObject = new Date();
        }
        
        const year = dateObject.getFullYear();
        const month = String(dateObject.getMonth() + 1).padStart(2, '0');
        const day = String(dateObject.getDate()).padStart(2, '0');
        const hours = String(dateObject.getHours()).padStart(2, '0');
        const minutes = String(dateObject.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day} ${hours}:${minutes}:00`;
    }

    const formattedDate = formatDateTimeForMySQL(schedule.date);

    /**
     * اضافه کردن تاریخ شروع به تنظیمات زمان‌بندی
     * @param {Object} settings - تنظیمات فعلی
     * @param {Date} startDate - تاریخ شروع
     * @returns {Object} تنظیمات به‌روزرسانی شده
     */
    const addStartDateToSettings = (settings, startDate) => {
        if (!startDate || !settings) return settings;
        
        const jalaliMonth = startDate.toLocaleDateString('fa-IR', { month: 'numeric' });
        const jalaliDay = startDate.toLocaleDateString('fa-IR', { day: 'numeric' });
        
        const persianToEnglish = (str) => {
            const persianNumbers = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
            return str.replace(/[۰-۹]/g, d => persianNumbers.indexOf(d));
        };
        
        const startMonth = parseInt(persianToEnglish(jalaliMonth));
        const startDay = parseInt(persianToEnglish(jalaliDay));
        
        const newSettings = { ...settings };
        
        if (!newSettings[startMonth]) {
            newSettings[startMonth] = [];
        }
        
        if (!newSettings[startMonth].includes(startDay)) {
            newSettings[startMonth] = [...newSettings[startMonth], startDay].sort((a, b) => a - b);
        }
        
        return newSettings;
    };
    
    /**
     * دریافت داده‌های کمپین از سرور برای ویرایش
     * @async
     * @param {string} campaignId - شناسه کمپین
     * @returns {Promise<Object|undefined>} داده‌های کمپین
     */
    const fetchCampaignData = async (campaignId) => {
        try {
            const response = await axios.get(`http://localhost:3001/api/campaigns/${campaignId}`);
            
            if (response.data) {
                const campaignData = response.data;
                
                const formattedFilters = {
                    filter_mo: campaignData.filter_mo || 'عدم انتخاب',
                    filter_level: campaignData.filter_level || 'عدم انتخاب',
                    filter_j: campaignData.filter_j || 'عدم انتخاب',
                    filter_age: campaignData.filter_age || 'عدم انتخاب',
                    filter_SemesterTitle: campaignData.filter_SemesterTitle || 'عدم انتخاب',
                };
                
                setFilters(formattedFilters);
                
                if (campaignData.scheduleSettings && Object.keys(campaignData.scheduleSettings).length > 0) {
                    let updatedSettings = campaignData.scheduleSettings;
                    if (campaignData.date && campaignData.repeatt === 'repeatt') {
                        updatedSettings = addStartDateToSettings(
                            campaignData.scheduleSettings,
                            new Date(campaignData.date)
                        );
                    }
                    
                    setScheduleSettings(updatedSettings);
                    setisSetDate(true);
                } else {
                    setScheduleSettings({});
                    setisSetDate(false);
                }
                
                setFilterKey(prev => prev + 1);
                return campaignData;
            }
        } catch (error) {
            console.error("خطا در دریافت اطلاعات کمپین:", error);
        }
    };

    /**
     * ایجاد کمپین جدید
     * @async
     * @returns {Promise<void>}
     */
    const handleCreateCampaign = async () => {
        if (!title.trim()) {
            showToast("لطفاً عنوان کمپین را وارد کنید", "error");
            return;
        }

        if (!msg.trim()) {
            showToast("لطفاً متن کمپین را وارد کنید", "error");
            return;
        }

        if (!isSetDate) {
            showToast("لطفاً زمان بندی را انتخاب کنید", "error");
            return;
        }

        let finalScheduleSettings = scheduleSettings;
        if (schedule.repeatt === 'repeatt' && schedule.date) {
            finalScheduleSettings = addStartDateToSettings(scheduleSettings, schedule.date);
        }

        const generatedId = uuidv4();
        const newCampaign = {
            campaign_id: generatedId,
            title: title || '',
            msg: msg || '',
            date: formattedDate,
            repeatt: schedule.repeatt || 'none',
            filter_mo: filters.filter_mo || 'عدم انتخاب',
            filter_level: filters.filter_level || 'عدم انتخاب',
            filter_j: filters.filter_j || 'عدم انتخاب',
            filter_age: filters.filter_age || 'عدم انتخاب',
            filter_SemesterTitle: filters.filter_SemesterTitle || 'عدم انتخاب',
            scheduleSettings: finalScheduleSettings
        };

        try {
            const campaignSuccess = await addCampaign(newCampaign);

            if (!campaignSuccess) {
                showToast("خطا در ایجاد کمپین", "error");
                return;
            }

            const response = await axios.post('http://localhost:3001/api/save-filtered-students', {
                campaign_id: generatedId,
                filters: filters
            });

            if (response.data && response.data.success) {
                showToast(response.data.message, "success");
                setTitle('');
                setMsg('');
                setisSetDate(false);
                setFilters({
                    filter_mo: 'عدم انتخاب',
                    filter_level: 'عدم انتخاب',
                    filter_j: 'عدم انتخاب',
                    filter_age: 'عدم انتخاب',
                    filter_SemesterTitle: 'عدم انتخاب',
                });
                setScheduleSettings({});
                setSchedule({ date: new Date(), repeatt: "none" });
            } else {
                showToast(response.data?.message || "خطا در ذخیره دانشجویان", "error");
            }
        } catch (error) {
            console.error('خطا:', error);
            showToast("خطا در ارتباط با سرور", "error");
        }
    };

    // بارگذاری داده‌های کمپین برای ویرایش
    useEffect(() => {
        if (editData) {
            if (editData.title) setTitle(editData.title);
            if (editData.msg) setMsg(editData.msg);
    
            const campaignId = editData.campaign_id || editData.index;
            if (campaignId) {
                setUuid(campaignId);
                fetchCampaignData(campaignId);
            }
    
            let dateToSet = new Date();
            if (editData.date) {
                let tempDate;
                if (typeof editData.date === 'string' && editData.date.includes(' ')) {
                    tempDate = new Date(editData.date.replace(' ', 'T'));
                } else {
                    tempDate = new Date(editData.date);
                }
                if (!isNaN(tempDate.getTime())) {
                    dateToSet = tempDate;
                }
            }
    
            setSchedule({
                date: dateToSet,
                repeatt: editData.repeatt || 'none'
            });
    
            setUpdatepage(true);
        }
    }, [editData]);

    /**
     * ویرایش کمپین موجود
     * @async
     * @returns {Promise<void>}
     */
    const changecmpn = async () => {
        try {
            let finalScheduleSettings = scheduleSettings;
            if (schedule.repeatt === 'repeatt' && schedule.date) {
                finalScheduleSettings = addStartDateToSettings(scheduleSettings, schedule.date);
            }

            const cmpn = {
                title: title,
                msg: msg,
                date: formattedDate,
                repeatt: schedule.repeatt,
                filter_mo: filters.filter_mo,
                filter_level: filters.filter_level,
                filter_j: filters.filter_j,
                filter_age: filters.filter_age,
                filter_SemesterTitle: filters.filter_SemesterTitle,
                scheduleSettings: finalScheduleSettings
            };
            
            const updateRes = await axios.put(`http://localhost:3001/api/campaigns/${uuid}`, cmpn);
            
            if (updateRes.status === 200) {
                const studentRes = await axios.post('http://localhost:3001/api/save-filtered-students', {
                    campaign_id: uuid,
                    filters: filters
                });
                
                if (studentRes.data && studentRes.data.success) {
                    showToast(`✅ ویرایش با موفقیت انجام شد`, "success");
                    await fetchCampaignData(uuid);
                    setReportKey(Date.now());
                }
            }
        } catch (error) {
            console.error(error);
            showToast("خطا در ویرایش", "error");
        }
    };
    
    return (
        <div className="mainbody">
            {notification.show && (
                <div className={`toast-notification ${notification.type === 'error' ? 'toast-error' : 'toast-success'}`}>
                    {notification.type === 'error' ? '⚠️' : '✅'}
                    {notification.message}
                </div>
            )}
            <div className="body">
                <div className="top">
                    <ExcelUploader />
                    <button>ورود از سایت آموزشگاه</button>
                </div>

                <FilterComponnent 
                    key={filterKey}
                    onFilterChange={setfilterhandler}  
                    initialFilters={filters}
                    updatePage={updatePage}
                />

                <div className="bottom">
                    <div className="campain_msg">
                        <input
                            type="text"
                            placeholder='عنوان کمپین'
                            className="input-text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                        />
                        <textarea
                            placeholder='نوشتن متن پیام کمپین'
                            value={msg}
                            onChange={e => setMsg(e.target.value)}
                        >{msg}</textarea>
                    </div>

                    <div className="box3">
                        <button onClick={() => setShowSchedule(true)}>
                            <img src={calender} alt="Calendar Icon" />
                            انتخاب زمان بندی
                        </button>
                    </div>

                    {updatePage ? (
                        <button onClick={changecmpn}>ویرایش کمپین</button>
                    ) : (
                        <button onClick={handleCreateCampaign}>ایجاد کمپین</button>
                    )}
                </div>

                {updatePage && <Report key={reportKey} campaignId={uuid} />}
            </div>

            {showSchedule && (
                <div className="modal-overlay" onClick={() => setShowSchedule(false)}>
                    <div className="modal-box" onClick={(e) => e.stopPropagation()}>
                        <h2>تنظیم زمان‌بندی ارسال</h2>

                        <div className="calendar-and-time-picker-wrapper">
                            <label>تاریخ ارسال پیام</label>
                            <DatePicker
                                value={schedule.date}
                                onChange={(value) => {
                                    const newDate = value instanceof Date ? value : new Date(value);
                                    const currentHour = schedule.date ? schedule.date.getHours() : 0;
                                    const currentMinute = schedule.date ? schedule.date.getMinutes() : 0;
                                    newDate.setHours(currentHour);
                                    newDate.setMinutes(currentMinute);
                                    setSchedule({ ...schedule, date: newDate });
                                }}
                                calendar={persian}
                                locale={persian_fa}
                                className="my-calendar"
                                containerClassName="my-calendar-container"
                                weekStartDayIndex={6}
                            />

                            <label style={{ marginTop: "20px", marginBottom: "10px" }}>ساعت ارسال پیام</label>
                            <div className="rmdp-time-column">
                                <div className="rmdp-time-container">
                                    <input
                                        type="number"
                                        min="0"
                                        max="23"
                                        className="rmdp-input rmdp-hour-input"
                                        value={schedule.date ? schedule.date.getHours()-1 : 0}
                                        onChange={(e) => {
                                            const hour = parseInt(e.target.value, 10);
                                            if (!isNaN(hour) && hour >= 0 && hour <= 23) {
                                                const currentDate = schedule.date ? new Date(schedule.date) : new Date();
                                                currentDate.setHours(hour);
                                                setSchedule({ ...schedule, date: currentDate });
                                            }
                                        }}
                                    />
                                </div>
                                <div className="rmdp-time-container">
                                    <span className="rmdp-time-separator">:</span>
                                    <input
                                        type="number"
                                        min="0"
                                        max="59"
                                        className="rmdp-input rmdp-minute-input"
                                        value={schedule.date ? schedule.date.getMinutes() : 0}
                                        onChange={(e) => {
                                            const minute = parseInt(e.target.value, 10);
                                            if (!isNaN(minute) && minute >= 0 && minute <= 59) {
                                                const currentDate = schedule.date ? new Date(schedule.date) : new Date();
                                                currentDate.setMinutes(minute);
                                                setSchedule({ ...schedule, date: currentDate });
                                            }
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <label style={{ marginTop: "20px" }}>ارسال تکرارشونده</label>
                        <select
                            value={schedule.repeatt}
                            onChange={(e) => setSchedule({ ...schedule, repeatt: e.target.value })}
                            className="input-select"
                        >
                            <option value="none">بدون تکرار</option>
                            <option value="repeatt">دارای تکرار</option>
                        </select>

                        {schedule.repeatt === 'repeatt' && (
                            <CustomRepeatSelector 
                                key={`repeat-${filterKey}`}
                                onSettingsChange={handleSettingsChange} 
                                initialSettings={scheduleSettings} 
                            />
                        )}

                        <div className="modal-buttons">
                            <button className="btn-gray" onClick={() => setShowSchedule(false)}>بستن</button>
                            <button className="btn-primary" onClick={() => {
                                if (!schedule.date) {
                                    alert("لطفاً تاریخ و زمان ارسال را انتخاب کنید.");
                                    return;
                                }
                                setisSetDate(true);
                                setShowSchedule(false);
                            }}>
                                ذخیره زمان‌بندی
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}