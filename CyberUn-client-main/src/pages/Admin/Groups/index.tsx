import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LeftBar } from '../../../common/components/LeftBar';
import classes from './style.module.scss';
import { Title } from '../../../common/components/H1';
import { Title as H3 } from '../../../common/components/H3';
import { Button } from '../../../common/components/Button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../services/AuthContext';

interface Group {
  id: number;
  name: string;
  course: {
    id: number;
    title: string;
  };
  teacher: {
    full_name: string;
    id: number;
  };
  active: boolean;
}

export const AdminGroups = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      console.log('User detected, fetching groups for:', user);

      const fetchGroups = async () => {
        try {
          const token = localStorage.getItem("token");
          const headers = {
            Authorization: `Bearer ${token}`,
          };

          const response = await axios.get<Group[]>(`${process.env.REACT_APP_API_URL}/groups`, { headers });
          console.log('Fetched groups:', response.data);

          if (user.role === 'teacher') {
            const teacherGroups = response.data.filter(group => group.teacher.id === user.id);
            setGroups(teacherGroups);
            console.log('Teacher groups:', teacherGroups);
          } else {
            setGroups(response.data);
          }
        } catch (error) {
          console.error('Error fetching groups:', error);
        }
      };

      fetchGroups();
    } else {
      console.log('User not detected');
    }
  }, [user]);

  const handleAddGroupClick = () => {
    navigate('/admin/groups/create');
  };

  const handleGroupClick = (groupId: number) => {
    navigate(`/admin/groups/${groupId}`);
  };

  return (
    <div className={classes['container']}>
      <LeftBar />
      <div className={classes['content']}>
        <div className={classes['title-button']}>
          <Title text={'Ученики и группы'} />
          {user?.role === 'admin' && (
            <Button onClick={handleAddGroupClick}>Добавить группу</Button>
          )}
        </div>
        <input type='text' placeholder='Поиск' className={classes['search-input']} />
        <div className={classes['table']}>
          <div className={classes['row']}>
            <H3 text={'Группа'} color='purple' />
            <H3 text={'Курс'} color='purple' />
            <H3 text={'ФИО преподавателя'} color='purple' />
            <H3 text={'Активность'} color='purple' />
          </div>
          {groups.map(group => (
            <div key={group.id} className={classes['row']} onClick={() => handleGroupClick(group.id)}>
              <p className={classes['link']}>{group.name}</p>
              <p>{group.course.title}</p>
              <p>{group.teacher.full_name}</p>
              <p className={group.active ? classes['active'] : classes['inactive']}>
                {group.active ? 'Активен' : 'Неактивен'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
