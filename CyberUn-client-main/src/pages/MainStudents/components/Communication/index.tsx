import React from 'react';
import classes from './style.module.scss';
import { TeacherCommunication } from '../TeacherCommunication';
import { Title as H1 } from '../../../../common/components/H1';

interface Teacher {
  id: number;
  full_name: string;
}

interface CommunicationProps {
  teachers: Teacher[];
}

export const Communication: React.FC<CommunicationProps> = ({ teachers }) => {
  return (
    <div className={classes['main-content__communication'] + ' ' + classes['communication']}>
      <H1 text='Связь с преподавателем' />
      {teachers.map(teacher => (
        <TeacherCommunication key={teacher.id} name={teacher.full_name} direction='Программирование' />
      ))}
    </div>
  );
};
