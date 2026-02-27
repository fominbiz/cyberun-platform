import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import { CourseBlock } from '../../common/components/CourseBlock';
import classes from './style.module.scss';

interface Lesson {
  id: number;
  title: string;
  description: string;
}

export const Lessons = () => {
  const { courseSlug, sectionSlug } = useParams();
  const location = useLocation();
  const [courseName, setCourseName] = useState(location.state?.courseName || '');
  const [lessons, setLessons] = useState<Lesson[]>([]);

  useEffect(() => {
    const fetchLessons = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,  // Ensure Bearer prefix
        };

        const response = await fetch(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections/${sectionSlug}/lessons`, { headers });
        const data = await response.json();
        setLessons(data);
      } catch (error) {
        console.error('Error fetching lessons:', error);
      }
    };

    fetchLessons();
  }, [courseSlug, module]);

  return (
    <div className={`${classes.container} ${classes.lessons}`}>
      <LeftBar />
      <div className={classes['lessons__body']}>
        <div className={classes['lessons__inner']}>
          <div className={classes['lessons__course-title']}>
            <H1 text='Курс:' />
          </div>
          <div className={classes['lessons__course-name']}>
            <H1 text={courseName} color='red' />
          </div>
          <div className={`${classes['lessons__passed-lessons']} ${classes['passed-lessons']}`}>
            <H1 text='Текущие уроки' />
            <div className={classes['passed-lessons__lessons']}>
              {lessons.map((lesson) => (
                <Link
                  key={lesson.id}
                  to={`/courses/${courseSlug}/${sectionSlug}/lessons/${lesson.id}`}
                  state={{ courseName }} // Pass courseName as state
                >
                  <CourseBlock
                    title={`Урок ${lesson.title}:`}
                    subtitle={lesson.description || 'Описание отсутствует'}
                    styles={{
                      background: 'linear-gradient(273.48deg, #EE5D5D -26.77%, #FE6356 97.74%)',
                      margin: '10px 0 0 0',
                      cursor: 'pointer',
                    }}
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Lessons;
