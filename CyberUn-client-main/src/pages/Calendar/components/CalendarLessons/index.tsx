import React from 'react';
import classes from './style.module.scss';
import { Title as H2 } from '../../../../common/components/H2';
import { CalendarLesson } from './components/CalendarLesson';
import { format, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { ru as ruLocale } from 'date-fns/locale'; // Импортируем ruLocale правильно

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
  lesson: {
    title: string;
  };
}

interface CalendarLessonsProps {
  lessonSchedules: LessonSchedule[];
}

export const CalendarLessons: React.FC<CalendarLessonsProps> = ({ lessonSchedules }) => {
  const getLessonsForCurrentWeek = () => {
    const today = new Date();
    const weekStart = startOfWeek(today);
    const weekEnd = endOfWeek(today);

    const lessons = lessonSchedules.filter(schedule => {
      const scheduledDate = new Date(schedule.scheduled_at);
      return isWithinInterval(scheduledDate, { start: weekStart, end: weekEnd });
    }).map(schedule => ({
      date: format(new Date(schedule.scheduled_at), 'dd MMMM yyyy', { locale: ruLocale }), // Используем ruLocale
      subject: schedule.group.course.title,
      lessonTitle: schedule.lesson.title,
      link: `/courses/${schedule.group.course.slug}/${schedule.group.course.slug}/lessons/${schedule.lesson_id}`,
    }));

    console.log('Lessons for current week:', lessons);  // Debug log
    return lessons;
  };

  const lessonsForCurrentWeek = getLessonsForCurrentWeek();

  return (
    <div className={classes['calendar__lessons']}>
      <H2 text='Занятия на этой неделе:' />
      <ul className={classes['calendar__lessons-list']}>
        {lessonsForCurrentWeek.length > 0 ? (
          lessonsForCurrentWeek.map((lesson, index) => (
            <li key={index}>
              <CalendarLesson
                styles={{ color: '#6E14AC' }}
                paragraphs={[
                  `${lesson.date}, ${lesson.subject}`
                ]}
              />
            </li>
          ))
        ) : (
          <p>Нет занятий на этой неделе</p>
        )}
      </ul>
    </div>
  );
};
