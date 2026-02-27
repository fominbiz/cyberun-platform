import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LeftBar } from '../../../common/components/LeftBar';
import classes from './style.module.scss';
import { useNavigate } from 'react-router-dom';

interface Course {
  id: number;
  title: string;
  description: string;
  slug: string;
}

interface Teacher {
  id: number;
  full_name: string;
}

interface Student {
  id: number;
  full_name: string;
}

export const GroupForm: React.FC = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedTeacher, setSelectedTeacher] = useState<string>('');
  const [selectedStudents, setSelectedStudents] = useState<Student[]>([]);
  const [showStudentPopup, setShowStudentPopup] = useState<boolean>(false);
  const [groupName, setGroupName] = useState<string>('');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,  // Ensure Bearer prefix
        };

        const response = await axios.get<Course[]>(`${process.env.REACT_APP_API_URL}/courses/child_courses`, { headers });
        setCourses(response.data);
      } catch (error) {
        console.error('Error fetching courses:', error);
      }
    };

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

    const fetchStudents = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,  // Ensure Bearer prefix
        };

        const response = await axios.get<Student[]>(`${process.env.REACT_APP_API_URL}/users/students`, { headers });
        setStudents(response.data);
      } catch (error) {
        console.error('Error fetching students:', error);
      }
    };

    fetchCourses();
    fetchTeachers();
    fetchStudents();
  }, []);

  const handleAddStudent = (student: Student) => {
    setSelectedStudents([...selectedStudents, student]);
    setShowStudentPopup(false);
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,  // Ensure Bearer prefix
      };

      const response = await axios.post(`${process.env.REACT_APP_API_URL}/groups`, {
        group: {
          name: groupName,
          course_id: selectedCourse,
          teacher_id: selectedTeacher,
          student_ids: selectedStudents.map(student => student.id)
        }
      }, { headers });

      console.log('Group created:', response.data);
      navigate('/admin/groups');  // Redirect to /admin/groups after successful creation
    } catch (error) {
      console.error('Error creating group:', error);
    }
  };

  return (
    <div className={`${classes.container} ${classes.courses}`}>
      <LeftBar />
      <div className={classes['group-form']}>
        <h2>Создать группу</h2>
        <div className={classes['group-form__row']}>
          <label>Название группы:</label>
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Введите название группы"
          />
        </div>
        <div className={classes['group-form__row']}>
          <label>Курс:</label>
          <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)}>
            <option value="">Выберите курс</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.title}</option>
            ))}
          </select>
        </div>
        <div className={classes['group-form__row']}>
          <label>Учитель:</label>
          <select value={selectedTeacher} onChange={(e) => setSelectedTeacher(e.target.value)}>
            <option value="">Выберите учителя</option>
            {teachers.map((teacher) => (
              <option key={teacher.id} value={teacher.id}>{teacher.full_name}</option>
            ))}
          </select>
        </div>
        <div className={classes['group-form__row']}>
          <button type="button" onClick={() => setShowStudentPopup(true)}>Добавить ученика</button>
        </div>
        {showStudentPopup && (
          <div className={classes['student-popup']}>
            <h3>Выберите ученика</h3>
            <ul>
              {students.map((student) => (
                <li key={student.id} onClick={() => handleAddStudent(student)}>{student.full_name}</li>
              ))}
            </ul>
          </div>
        )}
        <div className={classes['group-form__row']}>
          <h3>Выбранные ученики:</h3>
          <ul>
            {selectedStudents.map((student) => (
              <li key={student.id}>{student.full_name}</li>
            ))}
          </ul>
        </div>
        <div className={classes['group-form__row']}>
          <button type="button" onClick={handleSubmit}>Создать группу</button>
        </div>
      </div>
    </div>
  );
};
