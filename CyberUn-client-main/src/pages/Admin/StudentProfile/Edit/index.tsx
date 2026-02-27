import React, { useState, useEffect, ChangeEvent } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { LeftBar } from '../../../../common/components/LeftBar';
import { Title as H1 } from '../../../../common/components/H1';
import { Button } from '../../../../common/components/Button';
import classes from './style.module.scss';
import { useAuth } from '../../../../services/AuthContext';

interface Student {
  email: string;
  full_name: string;
  phone_number: string;
  avatar_url?: string;
}

interface Parent {
  email: string;
  full_name: string;
  phone_number: string;
}

export const StudentProfileSettings: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student>({
    email: '',
    full_name: '',
    phone_number: '',
    avatar_url: 'student-avatar-1.png'
  });
  const [parent, setParent] = useState<Parent>({
    email: '',
    full_name: '',
    phone_number: ''
  });
  const [selectedAvatar, setSelectedAvatar] = useState('student-avatar-1.png');

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };
        const response = await axios.get<{ student: Student, parent: Parent | null, groups: number[] }>(`${process.env.REACT_APP_API_URL}/student_data/${user.id}/edit`, { headers });
        setStudent(response.data.student);
        setSelectedAvatar(response.data.student.avatar_url || 'student-avatar-1.png');
        if (response.data.parent) {
          setParent(response.data.parent);
        }
      } catch (error) {
        console.error('Error fetching student data:', error);
      }
    };

    fetchStudentData();
  }, [user]);

  const handleChangeStudent = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setStudent((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleChangeParent = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setParent((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleAvatarSelect = async (avatarFilename: string) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };
  
      const response = await fetch(`/avatars/${avatarFilename}`);
      const blob = await response.blob();
  
      const formData = new FormData();
      formData.append("avatar", blob, avatarFilename);
  
      // Отправляем запрос на сервер
      const uploadResponse = await axios.put(
        `${process.env.REACT_APP_API_URL}/student_data/${user.id}/upload_avatar`,
        formData,
        { headers }
      );
  
      setStudent((prevState) => ({
        ...prevState,
        avatar_url: uploadResponse.data.avatar_url,
      }));
      
      setSelectedAvatar(avatarFilename);
    } catch (error) {
      console.error("Error uploading avatar:", error);
    }
  };
  
  

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };
      await axios.put(`${process.env.REACT_APP_API_URL}/student_data/${user.id}/update_profile`, { student, parent }, { headers });
      navigate('/admin/students/profile');
    } catch (error) {
      console.error('Error saving student data:', error);
    }
  };

  return (
    <div className={classes.container}>
      <LeftBar />
      <div className={classes.content}>
        <H1 text="Настройки профиля" />
        <div className={classes.form}>
          <div className={classes['form-group']}>
            <label>ФИО родителя</label>
            <input
              type="text"
              name="full_name"
              value={parent.full_name}
              onChange={handleChangeParent}
              placeholder="Фамилия Имя"
            />
          </div>
          <div className={classes['form-group']}>
            <label>Телефон родителя</label>
            <input
              type="text"
              name="phone_number"
              value={parent.phone_number}
              onChange={handleChangeParent}
              placeholder="+7 (987) 654-32-21"
            />
            <label>Почта родителя</label>
            <input
              type="email"
              name="email"
              value={parent.email}
              onChange={handleChangeParent}
              placeholder="email@mail.com"
            />
          </div>
          <div className={classes['form-group']}>
            <label>ФИО ученика</label>
            <input
              type="text"
              name="full_name"
              value={student.full_name}
              onChange={handleChangeStudent}
              placeholder="Фамилия Имя"
            />
          </div>
          <div className={classes['form-group']}>
            <label>Телефон ученика</label>
            <input
              type="text"
              name="phone_number"
              value={student.phone_number}
              onChange={handleChangeStudent}
              placeholder="+7 (987) 654-32-01"
            />
            <label>Почта ученика</label>
            <input
              type="email"
              name="email"
              value={student.email}
              onChange={handleChangeStudent}
              placeholder="email@mail.com"
            />
          </div>

          {/* Выбор аватара */}
          <div className={classes.avatarSelection}>
            <h3>Выберите аватар</h3>
            <div className={classes.avatars}>
              {['student-avatar-1.png', 'student-avatar-2.png', 'student-avatar-3.png', 'student-avatar-4.png'].map((avatar) => (
                <img
                  key={avatar}
                  src={`/avatars/${avatar}`}
                  alt={`Avatar ${avatar}`}
                  className={`${classes.avatar} ${selectedAvatar === avatar ? classes.selected : ''}`}
                  onClick={() => handleAvatarSelect(avatar)}
                />
              ))}
            </div>
          </div>

          <Button onClick={handleSave}>Сохранить</Button>
        </div>
      </div>
    </div>
  );
};

export default StudentProfileSettings;
