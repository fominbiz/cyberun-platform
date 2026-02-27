import React from 'react';
import classes from './style.module.scss';
import { LessonSchedule } from '../../../../types';
import calendarArrow from '../../assets/icons/calendar-arrow.svg';


interface CalendarMobProps {
  lessonSchedules: LessonSchedule[];
}

export const CalendarMob: React.FC<CalendarMobProps> = ({ lessonSchedules }) => {
  const getLessonsForDay = (day: number) => {
    const date = new Date();
    date.setDate(day);
    const formattedDate = date.toISOString().split('T')[0];

    return lessonSchedules.some(schedule => schedule.scheduled_at.startsWith(formattedDate));
  };

  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const currentDate = new Date();
  const currentMonthYear = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

  return (
    <div className={classes.calendar}>
      <div className={classes['calendar__title']}>
        <p className={classes['calendar__date']}>{currentMonthYear}</p>
        <div className={classes['calendar__arrows']}>
          <img src={calendarArrow} alt="Previous Month" />
          <img src={calendarArrow} alt="Next Month" />
        </div>
      </div>
      <hr className={classes['calendar__line']} />
      <div className={classes['calendar__dates']}>
        <span className={classes['calendar__day-week']}>пн</span>
        <span className={classes['calendar__day-week']}>вт</span>
        <span className={classes['calendar__day-week']}>ср</span>
        <span className={classes['calendar__day-week']}>чт</span>
        <span className={classes['calendar__day-week']}>пт</span>
        <span className={classes['calendar__day-week']}>сб</span>
        <span className={classes['calendar__day-week']}>вс</span>

        {Array.from({ length: daysInMonth }, (_, day) => {
          const hasLesson = getLessonsForDay(day + 1);
          return (
            <div
              key={day + 1}
              className={`${classes['calendar__day']} ${hasLesson ? classes['calendar__day--highlighted'] : ''}`}
            >
              {day + 1}
            </div>
          );
        })}
      </div>
    </div>
  );
};
