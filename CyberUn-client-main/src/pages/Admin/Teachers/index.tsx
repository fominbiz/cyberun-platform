import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LeftBar } from '../../../common/components/LeftBar';
import classes from './style.module.scss';
import { Title } from '../../../common/components/H1';
import { Title as H3 } from '../../../common/components/H3';
import { useNavigate } from 'react-router-dom';

interface Teacher {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
}

export const AdminTeachers: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();

  const handleEditProfile = (teacherId: number) => {
    navigate(`/admin/teachers/edit/${teacherId}`);
  };

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,  // Ensure Bearer prefix
        };

        const response = await axios.get<Teacher[]>(`${process.env.REACT_APP_API_URL}/users/teachers`, { headers });
        setTeachers(response.data);
      } catch (error) {
        console.error('Error fetching teachers:', error);
      }
    };

    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter(teacher =>
    teacher.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={classes['container']}>
      <LeftBar />
      <div className={classes['content']}>
        <Title text={'Преподаватели'} styles={{ marginBottom: 27 }} />
        <input 
          type='text' 
          placeholder='Поиск' 
          className={classes['search-input']} 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className={classes['table']}>
          <div className={classes['row']}>
            <H3 text={'ФИО'} color='purple' />
            <H3 text={'Телефон'} color='purple' />
            <H3 text={'Почта'} color='purple' />
          </div>
          {filteredTeachers.map(teacher => (
            <div key={teacher.id} className={classes['row']} onClick={() => handleEditProfile(teacher.id)}>
              <p>{teacher.full_name}</p>
              <p>{teacher.phone_number}</p>
              <p>{teacher.email}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
