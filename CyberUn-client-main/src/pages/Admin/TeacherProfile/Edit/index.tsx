import React, { useState, useEffect, ChangeEvent } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { LeftBar } from '../../../../common/components/LeftBar';
import { Title as H1 } from '../../../../common/components/H1';
import { Button } from '../../../../common/components/Button';
import classes from './style.module.scss';
import { useAuth } from '../../../../services/AuthContext';

interface Teacher {
  email: string;
  full_name: string;
  phone_number: string;
}

export const TeacherProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher>({
    email: '',
    full_name: '',
    phone_number: ''
  });

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };
        console.log('Fetching teacher data with user ID:', user?.id);
        const response = await axios.get<{ teacher: Teacher }>(`${process.env.REACT_APP_API_URL}/teacher_data/${user?.id}/edit`, { headers });
        console.log('Fetched teacher data:', response.data);
        setTeacher(response.data.teacher);
      } catch (error) {
        console.error('Error fetching teacher data:', error);
      }
    };

    if (user) {
      fetchTeacherData();
    }
  }, [user]);

  const handleChangeTeacher = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTeacher((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };
      console.log('Saving teacher data:', teacher);
      await axios.put(`${process.env.REACT_APP_API_URL}/teacher_data/${user?.id}/update_profile`, { teacher }, { headers });
      console.log('Teacher data saved successfully');
      navigate('/admin/teachers/profile');
    } catch (error) {
      console.error('Error saving teacher data:', error);
    }
  };

  return (
    <div className={classes.container}>
      <LeftBar />
      <div className={classes.content}>
        <H1 text="Настройки профиля" />
        <div className={classes.form}>
          <div className={classes['form-group']}>
            <label>ФИО преподавателя</label>
            <input
              type="text"
              name="full_name"
              value={teacher.full_name}
              onChange={handleChangeTeacher}
              placeholder="Фамилия Имя"
            />
          </div>
          <div className={classes['form-group']}>
            <label>Телефон преподавателя</label>
            <input
              type="text"
              name="phone_number"
              value={teacher.phone_number}
              onChange={handleChangeTeacher}
              placeholder="+7 (987) 654-32-01"
            />
            <label>Почта преподавателя</label>
            <input
              type="email"
              name="email"
              value={teacher.email}
              onChange={handleChangeTeacher}
              placeholder="email@mail.com"
            />
          </div>
          <Button onClick={handleSave}>Сохранить</Button>
        </div>
      </div>
    </div>
  );
};
