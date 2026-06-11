import React, { useCallback } from 'react';
import './scheduler.css';

const DaySelector = React.memo(({ daysInMonth, selectedDays, onChange }) => {
    
    const toggleDay = useCallback((day) => {
        if (selectedDays.includes(day)) {
            // حذف روز
            onChange(selectedDays.filter(d => d !== day));
        } else {
            // اضافه کردن روز
            onChange([...selectedDays, day].sort((a, b) => a - b));
        }
    }, [selectedDays, onChange]);

    const isDaySelected = useCallback((day) => {
        return selectedDays && selectedDays.includes(day);
    }, [selectedDays]);

    return (
        <div className="days-grid">
            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => (
                <div
                    key={day}
                    className={isDaySelected(day) ? "day-button-selected" : "day-button"}
                    onClick={() => toggleDay(day)}
                >
                    {day}
                </div>
            ))}
        </div>
    );
});

export default DaySelector;