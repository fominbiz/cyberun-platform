import React, { useState, useEffect, ChangeEvent } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { LeftBar } from '../../../../common/components/LeftBar';
import { Title as H1 } from '../../../../common/components/H1';
import { Button } from '../../../../common/components/Button';
import classes from './style.module.scss';

interface Student {
  email: string;
  full_name: string;
  phone_number: string;
}

interface Parent {
  email: string;
  full_name: string;
  phone_number: string;
}

interface Group {
  id: number;
  name: string;
  course: { title: string };
  teacher: { full_name: string };
}

export const EditStudentProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [student, setStudent] = useState<Student>({
    email: '',
    full_name: '',
    phone_number: ''
  });
  const [parent, setParent] = useState<Parent>({
    email: '',
    full_name: '',
    phone_number: ''
  });
  const [allGroups, setAllGroups] = useState<Group[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };
        const response = await axios.get<{ student: Student, parent: Parent | null, groups: number[] }>(`${process.env.REACT_APP_API_URL}/student_data/${id}/edit`, { headers });
        setStudent(response.data.student);
        if (response.data.parent) {
          setParent(response.data.parent);
        }
        setSelectedGroups(response.data.groups || []);
      } catch (error) {
        console.error('Error fetching student data:', error);
      }
    };

    const fetchGroups = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await axios.get<Group[]>(`${process.env.REACT_APP_API_URL}/groups`, { headers });
        setAllGroups(response.data);
      } catch (error) {
        console.error('Error fetching groups:', error);
      }
    };

    fetchStudentData();
    fetchGroups();
  }, [id]);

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

  const handleGroupChange = (groupId: number) => {
    setSelectedGroups((prevSelectedGroups) =>
      prevSelectedGroups.includes(groupId)
        ? prevSelectedGroups.filter((id) => id !== groupId)
        : [...prevSelectedGroups, groupId]
    );
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };
      await axios.put(`${process.env.REACT_APP_API_URL}/student_data/${id}`, { student, parent, groups: selectedGroups }, { headers });
      navigate('/admin/students');
    } catch (error) {
      console.error('Error saving student data:', error);
    }
  };

  const filteredGroups = allGroups.filter(group =>
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={classes['container']}>
      <LeftBar />
      <div className={classes['content']}>
        <H1 text="Настройки профиля" />
        <div className={classes['form']}>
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
          <div className={classes['form-group']}>
            <label>Группы ученика</label>
            <input
              type="text"
              placeholder="Поиск"
              className={classes['search-input']}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div className={classes['groups-list']}>
              {filteredGroups.map((group) => (
                <div key={group.id}>
                  <input
                    type="checkbox"
                    checked={selectedGroups.includes(group.id)}
                    onChange={() => handleGroupChange(group.id)}
                  />
                  <label>{group.name} ({group.teacher.full_name})</label>
                </div>
              ))}
            </div>
          </div>
          <Button onClick={handleSave}>Сохранить</Button>
        </div>
      </div>
    </div>
  );
};
