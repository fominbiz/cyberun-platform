import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import { CourseBlock } from '../../common/components/CourseBlock';
import classes from './style.module.scss';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/AuthContext';

interface Course {
  id: number;
  title: string;
  description: string;
  slug: string;
}

export const Courses = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const navigate = useNavigate();

  const gradients = [
    'linear-gradient(80.75deg, #FFA800 -1.74%, #FFB118 92.47%)',
    'linear-gradient(273.48deg, #479CA3 -26.77%, #235291 97.74%)',
    'linear-gradient(120deg, #00F260 0%, #0575E6 100%)',
    'linear-gradient(120deg, #f0d373 0%, #f9bf4b 100%)'
  ];

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await axios.get<Course[]>(`${process.env.REACT_APP_API_URL}/courses`, { headers });
        setCourses(response.data);
      } catch (error) {
        console.error('Error fetching courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [user]);

  const getGradientByIndex = (index: number) => {
    return gradients[index % gradients.length];
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const renderCourses = (courses: Course[]) => {
    return (
      <div className={classes['courses__courses-block']}>
        {courses.map((course, index) => (
          <div key={course.id} className={classes['courses__course-block']}>
            <CourseBlock
              title={course.title}
              subtitle={course.description}
              styles={{
                background: getGradientByIndex(index),
                margin: '10px 0 0 0',
                cursor: 'pointer',
              }}
              onClick={() => navigate(`/courses/${course.slug}`)}
            />
          </div>
        ))}
      </div>
    );
  };

  const handleCreateCourseClick = () => {
    if (user?.role === 'admin') {
      navigate('/admin/courses/create');
    } else if (user?.role === 'teacher') {
      navigate('/courses/create');
    }
  };

  return (
    <div className={`${classes.container} ${classes.courses}`}>
      <LeftBar />
      <div className={classes['courses__body']}>
        {user?.role === 'teacher' || user?.role === 'admin' ? (
          <div className={classes['courses__header']}>
            <div className={classes['create-course-link']} onClick={handleCreateCourseClick}>
              Создать курс &#62;
            </div>
          </div>
        ) : null}
        <div className={classes['courses__inner']}>
          <div className={`${classes['courses__teacher-section']} ${classes['teacher-section']}`}>
            <H1 text='Курсы' />
            {renderCourses(courses)}
          </div>
        </div>
      </div>
    </div>
  );
};
