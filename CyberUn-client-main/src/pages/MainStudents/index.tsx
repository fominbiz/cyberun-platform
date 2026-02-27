import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom'; 
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import { CourseBlock } from '../../common/components/CourseBlock';
import { Communication } from './components/Communication';
import classes from './style.module.scss';
import { useAuth } from '../../services/AuthContext';
import { CalendarMob } from '../../common/components/Calendar';
import { LessonSchedule } from '../../../types';
import { startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';

interface Course {
  id: number;
  title: string;
  slug: string;
}

interface Teacher {
  id: number;
  full_name: string;
}

export const MainStudents: React.FC = () => {
  const { user } = useAuth();
  const [firstName, setFirstName] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [lessonSchedules, setLessonSchedules] = useState<LessonSchedule[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const validLessonSchedules = lessonSchedules.filter(schedule => schedule.lesson);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = {
          Authorization: `Bearer ${token}`,
        };
  
        let schedulesResponse;
  
        if (user?.role === 'teacher') {
          const firstNameResponse = await axios.get<{ first_name: string }>(`${process.env.REACT_APP_API_URL}/student_data/${user.id}/first_name`, { headers });
          setFirstName(firstNameResponse.data.first_name);
  
          const coursesResponse = await axios.get<Course[]>(`${process.env.REACT_APP_API_URL}/courses/teacher_courses`, { headers });
          setCourses(coursesResponse.data);
  
          schedulesResponse = await axios.get<LessonSchedule[]>(`${process.env.REACT_APP_API_URL}/lesson_schedules_teacher`, { headers });
        } else {
          const firstNameResponse = await axios.get<{ first_name: string }>(`${process.env.REACT_APP_API_URL}/student_data/${user.id}/first_name`, { headers });
          setFirstName(firstNameResponse.data.first_name);
  
          const coursesResponse = await axios.get<Course[]>(`${process.env.REACT_APP_API_URL}/courses/student_courses`, { headers });
          setCourses(coursesResponse.data);
  
          schedulesResponse = await axios.get<LessonSchedule[]>(`${process.env.REACT_APP_API_URL}/lesson_schedules_student`, { headers });

          const teachersResponse = await axios.get<Teacher[]>(`${process.env.REACT_APP_API_URL}/group_teachers`, { headers });
          setTeachers(teachersResponse.data);
        }
  
        setLessonSchedules(schedulesResponse.data);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
  
    fetchData();
  }, [user]);
  

  const formatDateInRussian = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };
  

  return (
    <div className={classes.container + ' ' + classes['main-students']}>
      <LeftBar />

      <div className={classes['main-students__main-content'] + ' ' + classes['main-content']}>
        <div className={classes['main-content__block']}>
          <H1 text={`Привет, ${firstName}!`} color='purple' />
          <div className={classes['main-content__courses']}>
            <H1 text='Мои курсы' />
            {courses.map(course => (
              <Link to={`/courses/${course.slug}`} key={course.id}>
                <CourseBlock
                  title={course.title}
                  styles={{
                    margin: '20px 0 0 0'
                  }}
                />
              </Link>
            ))}
          </div>
        </div>

        <div className={classes['main-content__block']}>
          <H1 text='Расписание' />
          <CalendarMob lessonSchedules={validLessonSchedules} />
          <p className={classes['main-content__upcoming-lessons']}>Ближайшие занятия:</p>
          <div className={classes['main-content__lessons']}>
            {lessonSchedules.length > 0 ? (
              lessonSchedules.map(schedule => (
                <Link
                  to={`/courses/${schedule.lesson.section.course.slug}/${schedule.lesson.section.slug}/lessons/${schedule.lesson_id}`}
                  key={schedule.lesson_id}
                >
                  <p className={classes['main-content__lesson']}>
                    <span>{formatDateInRussian(schedule.scheduled_at)}</span>
                    <span>{schedule.lesson.title}</span>
                  </p>
                  <hr className={classes['main-content__lessons-line']} />
                </Link>
              ))
            ) : (
              <p className={classes['main-content__no-lessons']}>Нет ближайших занятий</p>
            )}
          </div>
          {user?.role !== 'teacher' && <Communication teachers={teachers} />}
        </div>
      </div>
    </div>
  );
};