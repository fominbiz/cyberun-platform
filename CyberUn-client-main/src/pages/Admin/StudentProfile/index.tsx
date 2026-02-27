import React, { useState, useEffect } from 'react';
import { LeftBar } from '../../../common/components/LeftBar';
import classes from './style.module.scss';
import { Title } from '../../../common/components/H1';
import { Title as H3 } from '../../../common/components/H3';
import { Button } from '../../../common/components/Button';
import { useAuth } from '../../../services/AuthContext';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface Student {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
  role: string;
  avatar_url?: string; // Добавлено поле для URL аватара
}

interface Parent {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
}

export const AdminStudentProfile: React.FC = () => {
  const { user } = useAuth();
  const [studentData, setStudentData] = useState<Student | null>(null);
  const [parentData, setParentData] = useState<Parent | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        if (!user) {
          return;
        }

        const headers = {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        };

        const response = await axios.get<{ student: Student, parent: Parent | null }>(
          `${process.env.REACT_APP_API_URL}/student_data/${user.id}`,
          { headers }
        );

        setStudentData(response.data.student);
        setParentData(response.data.parent);
      } catch (error) {
        console.error('Error fetching student data:', error);
      }
    };

    fetchStudentData();
  }, [user]);

  if (!studentData) {
    return <div>Loading...</div>;
  }

  const handleEditProfile = () => {
    navigate('/admin/students/profile/edit');
  };

  return (
    <div className={classes['container']}>
      <LeftBar />
      <div className={classes['content']}>
        {studentData.role === 'teacher' ? (
          <Title text={'Профиль учителя:'} styles={{ marginBottom: 9 }} />
        ) : (
          <Title text={'Профиль ученика:'} styles={{ marginBottom: 9 }} />
        )}
        <div className={classes['image-info']}>
          {/* Используем avatar_url для отображения аватара */}
          <div
            className={classes['image']}
            style={{
              backgroundImage: `url(${studentData.avatar_url || '/avatar.png'})`, // Используем avatar_url или дефолтное изображение
            }}
          ></div>

          <div className={classes['info']}>
            <Title text={studentData.full_name} styles={{ marginBottom: 10 }} />
            <div className={classes['contacts']}>
              <H3 text={'Телефон:'} color='black' />
              <span className={classes['contact-info']}>
                {studentData.phone_number}
              </span>
              <H3 text={'Email:'} color='black' styles={{ marginTop: 15 }} />
              <span className={classes['contact-info']}>
                {studentData.email}
              </span>
              {parentData && (
                <>
                  <H3 text={'Телефон родителя:'} color='black' styles={{ marginTop: 15 }} />
                  <span className={classes['contact-info']}>
                    {parentData.phone_number}
                  </span>
                  <H3 text={'Email родителя:'} color='black' styles={{ marginTop: 15 }} />
                  <span className={classes['contact-info']}>
                    {parentData.email}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className={classes['buttons']}>
          <div className={classes['buttons-column']}>
            <Button>Связаться с преподавателем</Button>
            <Button onClick={handleEditProfile}>Редактировать профиль</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminStudentProfile;
