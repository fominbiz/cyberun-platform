import React, { useState, useEffect } from 'react';
import axios from 'axios';
import classes from './style.module.scss';
import { LeftBar } from '../../common/components/LeftBar';
import { CalendarHeader } from './components/CalendarHeader';
import { CalendarBlock } from './components/CalendarBlock';
import { CalendarLessons } from './components/CalendarLessons';
import { CalendarMob } from '../../common/components/Calendar';
import { useAuth } from '../../services/AuthContext';
import { LessonSchedule } from '../../../types';

export const Calendar: React.FC = () => {
  const { user } = useAuth();
  const [lessonSchedules, setLessonSchedules] = useState<LessonSchedule[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [currentMonthYear, setCurrentMonthYear] = useState<string>('');

  useEffect(() => {
    const fetchLessonSchedules = async () => {
      if (user) {
        try {
          const token = localStorage.getItem("token");
          const headers = {
            Authorization: `Bearer ${token}`,
          };

          let response;

          if (user.role === 'teacher') {
            // Запрос для учителей
            response = await axios.get<LessonSchedule[]>(`${process.env.REACT_APP_API_URL}/lesson_schedules_teacher`, { headers });
          } else {
            // Запрос для учеников/родителей
            response = await axios.get<LessonSchedule[]>(`${process.env.REACT_APP_API_URL}/lesson_schedules_student`, { headers });
          }

          console.log('Fetched lesson schedules:', response.data);
          setLessonSchedules(response.data);
        } catch (error) {
          console.error('Error fetching lesson schedules:', error);
        } finally {
          setLoading(false);
        }
      } else {
        setLoading(false);
      }
    };

    fetchLessonSchedules();
  }, [user]);

  useEffect(() => {
    const getCurrentMonthYear = () => {
      const date = new Date();
      const month = date.toLocaleString('default', { month: 'long' });
      const year = date.getFullYear();
      setCurrentMonthYear(`${month} ${year}`);
    };

    getCurrentMonthYear();
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className={classes['container'] + ' ' + classes['calendar']}>
      <LeftBar />

      {lessonSchedules.length > 0 ? (
        <div className={classes['calendar__body']}>
          <CalendarHeader title={currentMonthYear} />

          <div className={classes['calendar__block-wrapper']}>
            <CalendarBlock lessonSchedules={lessonSchedules} />
          </div>

          <div className={classes['calendar__mob-wrapper']}>
            <CalendarMob lessonSchedules={lessonSchedules} />
          </div>

          <CalendarLessons lessonSchedules={lessonSchedules} />
        </div>
      ) : (
        <div className={classes['calendar__body']}>
          <h1>У вас пока нет активных курсов, пожалуйста свяжитесь с администратором</h1>
        </div>
      )}
    </div>
  );
};

export default Calendar;
