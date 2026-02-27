import React, { useState, useEffect } from 'react';
import axios from 'axios';
import classes from './StudentModal.module.scss';
import { Title as H3 } from '../../../../common/components/H3';
import plus from '../../../../common/assets/icons/plus-light.svg';

interface Student {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
}

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStudent: (student: Student) => void;
  groupId: string;
}

const StudentModal: React.FC<StudentModalProps> = ({ isOpen, onClose, onAddStudent, groupId }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [groupStudents, setGroupStudents] = useState<number[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await axios.get<Student[]>(`${process.env.REACT_APP_API_URL}/users/students`, { headers });
        setStudents(response.data);

        const groupResponse = await axios.get<Student[]>(`${process.env.REACT_APP_API_URL}/groups/${groupId}/students`, { headers });
        setGroupStudents(groupResponse.data.map(student => student.id));
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    };

    if (isOpen) {
      fetchStudents();
    }
  }, [isOpen, groupId]);

  const handleAddStudent = (student: Student) => {
    onAddStudent(student);
    onClose();
  };

  if (!isOpen) return null;

  const filteredStudents = students.filter(student => student.full_name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className={classes['modal']}>
      <div className={classes['modal-content']}>
      <h2>Добавить студента в группу</h2>
        <div className={classes['modal-options']}>
          <input
            type="text"
            placeholder="Поиск"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={classes['search-input']}
          />
          <button onClick={onClose} className={classes['close-button']}>&times;</button>
        </div>
        <div className={classes['table']}>
          <div className={classes['row']}>
            <H3 text={'ФИО ученика'} color='purple' />
            <H3 text={'Телефон'} color='purple' />
            <H3 text={'Почта'} color='purple' />
            <H3 text={'Добавить'} color='purple' />
          </div>
          {filteredStudents.map(student => (
            <div key={student.id} className={classes['row']}>
              <p>{student.full_name}</p>
              <p>{student.phone_number}</p>
              <p>{student.email}</p>
              {!groupStudents.includes(student.id) && (
                <div className={classes['plus_button']} onClick={() => handleAddStudent(student)}>
                  <img src={plus} alt="Add student" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentModal;
