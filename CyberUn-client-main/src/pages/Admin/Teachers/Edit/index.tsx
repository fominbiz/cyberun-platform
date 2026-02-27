import React, { useState, useEffect, ChangeEvent } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { LeftBar } from '../../../../common/components/LeftBar';
import { Title as H1 } from '../../../../common/components/H1';
import { Button } from '../../../../common/components/Button';
import classes from './style.module.scss';

interface Teacher {
  email: string;
  full_name: string;
  phone_number: string;
}

interface Group {
  id: number;
  name: string;
  assigned: boolean;
}

export const EditTeacherProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [teacher, setTeacher] = useState<Teacher>({
    email: '',
    full_name: '',
    phone_number: ''
  });

  const [allGroups, setAllGroups] = useState<Group[]>([]);
  const [selectedGroups, setSelectedGroups] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };
        const response = await axios.get<{ teacher: Teacher, groups: Group[] }>(`${process.env.REACT_APP_API_URL}/teacher_data/${id}/edit`, { headers });
        setTeacher(response.data.teacher);
        const assignedGroups = response.data.groups.filter(group => group.assigned).map(group => group.id);
        setSelectedGroups(assignedGroups);
        setAllGroups(response.data.groups);
      } catch (error) {
        console.error('Error fetching teacher data:', error);
      }
    };

    fetchTeacherData();
  }, [id]);

  const handleChangeTeacher = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTeacher((prevState) => ({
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
      await axios.put(`${process.env.REACT_APP_API_URL}/teacher_data/${id}`, { teacher, groups: selectedGroups }, { headers });
      navigate('/admin/teachers');
    } catch (error) {
      console.error('Error saving teacher data:', error);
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
            <label>ФИО учителя</label>
            <input
              type="text"
              name="full_name"
              value={teacher.full_name}
              onChange={handleChangeTeacher}
              placeholder="Фамилия Имя"
            />
          </div>
          <div className={classes['form-group']}>
            <label>Телефон учителя</label>
            <input
              type="text"
              name="phone_number"
              value={teacher.phone_number}
              onChange={handleChangeTeacher}
              placeholder="+7 (987) 654-32-01"
            />
            <label>Почта учителя</label>
            <input
              type="email"
              name="email"
              value={teacher.email}
              onChange={handleChangeTeacher}
              placeholder="email@mail.com"
            />
          </div>
          <div className={classes['form-group']}>
            <label>Группы учителя</label>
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
                  <label>{group.name}</label>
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
