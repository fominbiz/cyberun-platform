import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LeftBar } from '../../../common/components/LeftBar';
import classes from './style.module.scss';
import { Title } from '../../../common/components/H1';
import { Title as H3 } from '../../../common/components/H3';
import { useNavigate } from 'react-router-dom';

interface Student {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
}

export const AdminStudents: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchText, setSearchText] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await axios.get<Student[]>(`${process.env.REACT_APP_API_URL}/users/students`, { headers });
        setStudents(response.data);
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    };

    fetchStudents();
  }, []);

  const handleEditProfile = (studentId: number) => {
    navigate(`/admin/students/edit/${studentId}`);
  };

  const filteredStudents = students.filter(student => 
    student.full_name.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <div className={classes['container']}>
      <LeftBar />

      <div className={classes['content']}> 
        <div className={classes['title-button']}>
          <Title text={'Ученики'} />
        </div>

        <input 
          type='text' 
          placeholder='Поиск' 
          className={classes['search-input']} 
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
        />

        <div className={classes['table']}>
          <div className={classes['row']}>
            <H3 text={'ФИО ученика'} color='purple' />
            <H3 text={'Телефон'} color='purple' />
            <H3 text={'Почта'} color='purple' />
          </div>
          {filteredStudents.map(student => (
            <div key={student.id} className={classes['row']} onClick={() => handleEditProfile(student.id)}>
              <p className={classes['clickable']}>{student.full_name}</p>
              <p>{student.phone_number}</p>
              <p>{student.email}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminStudents;
