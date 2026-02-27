import React from 'react';
import classes from './style.module.scss';
import { CalendarDayBlock } from './components/CalendarDayBlock';
import { format } from 'date-fns';

interface LessonSchedule {
  lesson_id: number;
  scheduled_at: string;
  group: {
    id: number;
    course: {
      id: number;
      title: string;
      description?: string;
      slug: string;
    };
  };
}

interface CalendarBlockProps {
  lessonSchedules: LessonSchedule[];
}

export const CalendarBlock: React.FC<CalendarBlockProps> = ({ lessonSchedules }) => {
  const getLessonsForDay = (day: number) => {
    const date = new Date();
    date.setDate(day);
    const formattedDate = date.toISOString().split('T')[0];

    return lessonSchedules
      .filter(schedule => schedule.scheduled_at.startsWith(formattedDate))
      .map(schedule => ({
        date: format(new Date(schedule.scheduled_at), 'dd/MM/yyyy HH:mm'),
        subject: schedule.group.course.title, // Using course title as subject
      }));
  };

  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();

  return (
    <div className={classes['calendar__calendar-block'] + ' ' + classes['calendar-block']}>
      {Array.from({ length: daysInMonth }, (_, day) => (
        <CalendarDayBlock 
          key={day + 1} 
          day={day + 1} 
          lessons={getLessonsForDay(day + 1)} 
        />
      ))}
    </div>
  );
};
