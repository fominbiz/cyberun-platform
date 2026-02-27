import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import { CourseBlock } from '../../common/components/CourseBlock';
import { Button } from '../../common/components/Button';
import { useAuth } from '../../services/AuthContext';
import classes from './style.module.scss';

interface Module {
  id: number;
  title: string;
  description: string;
  slug: string;
}

export const Modules = () => {
  const { courseSlug } = useParams();
  const { user } = useAuth();
  const [courseName, setCourseName] = useState('');
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);  // Loading state
  const [error, setError] = useState<string | null>(null);  // Error state

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await fetch(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections`, { headers });
        
        if (!response.ok) {
          throw new Error('Failed to fetch modules');
        }

        const data = await response.json();

        setCourseName(data.course_name);
        setModules(data.sections || []);  // Fallback to empty array if sections is undefined
        setLoading(false);
      } catch (error) {
        setError('Error fetching modules');
        console.error('Error fetching modules:', error);
        setLoading(false);
      }
    };

    fetchModules();
  }, [courseSlug]);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>{error}</div>;
  }

  return (
    <div className={`${classes.container} ${classes.modules}`}>
      <LeftBar />
      <div className={classes['modules__body']}>
        <div className={classes['modules__inner']}>
          <div className={classes['modules__course-title']}>
            <H1 text='Курс:' />
            {user?.role === 'admin' || user?.role === 'teacher' ? (
              <Link to={`/courses/${courseSlug}/edit`}>
                <Button className={classes['edit-button']}>Редактировать</Button>
              </Link>
            ) : null}
          </div>
          <div className={classes['modules__course-name']}>
            <H1 text={courseName} color='red' />
          </div>
          <div className={`${classes['modules__passed-modules']} ${classes['passed-modules']}`}>
            <H1 text='Текущие модули' />
            <div className={classes['passed-modules__modules']}>
              {modules.length > 0 ? (
                modules.map((module) => (
                  <Link
                    key={module.id}
                    to={`/courses/${courseSlug}/${module.slug}/lessons/`}
                    state={{ courseName }}
                  >
                    <CourseBlock
                      title={`Модуль ${module.title}:`}
                      subtitle={module.description}
                      styles={{
                        background: 'linear-gradient(273.48deg, #EE5D5D -26.77%, #FE6356 97.74%)',
                        margin: '10px 0 0 0',
                        cursor: 'pointer',
                      }}
                    />
                  </Link>
                ))
              ) : (
                <p>No modules available</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Modules;
