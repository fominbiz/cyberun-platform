import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { LeftBar } from '../../../../common/components/LeftBar';
import { Title as H1 } from '../../../../common/components/H1';
import { Title as H3 } from '../../../../common/components/H3';
import { Button } from '../../../../common/components/Button';
import DatePicker from 'react-datepicker';
import { parseISO } from 'date-fns';
import 'react-datepicker/dist/react-datepicker.css';
import Modal from './Modal';
import TestPopup from './TestPopup';
import HomeworkPopup from './HomeworkPopup';
import Tab from '../../../../common/components/Tab';
import StudentModal from './StudentModal';
import UploadFilesPopup from './UploadFilesPopup';
import classes from './style.module.scss';
import plus from '../../../../common/assets/icons/plus-light.svg';
import VideoPopup from './VideoPopup';
import { useAuth } from '../../../../services/AuthContext';

interface Lesson {
  id: number;
  title: string;
  date?: string;
  videoUrl?: string;
}

interface Module {
  id: number;
  title: string;
  lessons: Lesson[];
}

interface Group {
  id: number;
  name: string;
  course: { title: string };
  teacher_id: number;
}

interface GroupData {
  course_title: string;
  modules: Module[];
}

interface LessonSchedule {
  lesson_id: number;
  scheduled_at: string;
}

interface TestInfo {
  lesson_id: number;
  has_test: boolean;
}

interface HomeworkInfo {
  lesson_id: number;
  has_homework: boolean;
}

interface Student {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
}

interface TestResult {
  lesson_id: number;
  score: number;
}

interface Teacher {
  id: number;
  full_name: string;
}

interface StudentWithResults extends Student {
  test_results: TestResult[];
}

export const GroupProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [courseTitle, setCourseTitle] = useState<string>('');
  const [modules, setModules] = useState<Module[]>([]);
  const [schedule, setSchedule] = useState<{ [lessonId: string]: Date | null }>({});
  const [showTestPopup, setShowTestPopup] = useState(false);
  const [showHomeworkPopup, setShowHomeworkPopup] = useState(false);
  const [selectedLessonId, setSelectedLessonId] = useState<number | null>(null);
  const [selectedLessonVideoUrl, setSelectedLessonVideoUrl] = useState<string | null>(null);
  const [tests, setTests] = useState<{ [lessonId: number]: boolean }>({});
  const [homeworks, setHomeworks] = useState<{ [lessonId: number]: boolean }>({});
  const [students, setStudents] = useState<StudentWithResults[]>([]);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedTeacher, setSelectedTeacher] = useState<number | null>(null);
  const [showOptions, setShowOptions] = useState<number | null>(null);
  const optionsRef = useRef<HTMLDivElement | null>(null);
  const [showUploadFilesPopup, setShowUploadFilesPopup] = useState(false);
  const [showVideoPopup, setShowVideoPopup] = useState(false);

  const handleUploadFiles = (lessonId: number) => {
    setSelectedLessonId(lessonId);
    setShowUploadFilesPopup(true);
    setShowOptions(null);
  };

  const handleAddVideo = (lessonId: number) => {
    const lesson = modules.flatMap(module => module.lessons).find(lesson => lesson.id === lessonId);
    setSelectedLessonId(lessonId);
    setSelectedLessonVideoUrl(lesson?.videoUrl || null);
    setShowVideoPopup(true);
    setShowOptions(null);
  };

  useEffect(() => {
    const fetchGroupData = async () => {
      try {
        const token = localStorage.getItem('token');
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const groupResponse = await axios.get<Group>(`${process.env.REACT_APP_API_URL}/groups/${id}`, { headers });
        setGroup(groupResponse.data);
        setSelectedTeacher(groupResponse.data.teacher_id); // Устанавливаем текущего учителя

        const modulesResponse = await axios.get<GroupData>(`${process.env.REACT_APP_API_URL}/groups/${id}/modules`, { headers });
        setCourseTitle(modulesResponse.data.course_title);
        setModules(modulesResponse.data.modules);

        const schedulesResponse = await axios.get<LessonSchedule[]>(`${process.env.REACT_APP_API_URL}/groups/${id}/lesson_schedules`, { headers });
        const schedules = schedulesResponse.data.reduce((acc, schedule) => {
          acc[schedule.lesson_id.toString()] = parseISO(schedule.scheduled_at);
          return acc;
        }, {} as { [lessonId: string]: Date | null });
        setSchedule(schedules);

        const lessons = modulesResponse.data.modules.flatMap(module => module.lessons);

        const lessonsWithVideoUrls = await Promise.all(
          lessons.map(async (lesson) => {
            try {
              const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lesson.id}`, { headers });
              return { ...lesson, videoUrl: response.data.video_url };
            } catch (error) {
              console.error(`Error fetching video URL for lesson ${lesson.id}:`, error);
              return lesson;
            }
          })
        );

        setModules(modulesResponse.data.modules.map(module => ({
          ...module,
          lessons: lessonsWithVideoUrls.filter(lesson => lesson.id && module.lessons.some(mLesson => mLesson.id === lesson.id))
        })));

        const testsResponse = await axios.post<TestInfo[]>(`${process.env.REACT_APP_API_URL}/tests/has_tests`, { lesson_ids: lessons.map(lesson => lesson.id) }, { headers });
        const testsState = testsResponse.data.reduce((acc, curr) => {
          acc[curr.lesson_id] = curr.has_test;
          return acc;
        }, {} as { [lessonId: number]: boolean });
        setTests(testsState);

        const homeworksResponse = await axios.post<HomeworkInfo[]>(`${process.env.REACT_APP_API_URL}/homeworks/has_homeworks`, { lesson_ids: lessons.map(lesson => lesson.id) }, { headers });
        const homeworksState = homeworksResponse.data.reduce((acc, curr) => {
          acc[curr.lesson_id] = curr.has_homework;
          return acc;
        }, {} as { [lessonId: number]: boolean });
        setHomeworks(homeworksState);

        const studentsResponse = await axios.get<StudentWithResults[]>(`${process.env.REACT_APP_API_URL}/groups/${id}/test_results`, { headers });
        setStudents(studentsResponse.data);

        const teachersResponse = await axios.get<Teacher[]>(`${process.env.REACT_APP_API_URL}/group_teachers_list`, { headers });
        setTeachers(teachersResponse.data);
      } catch (error) {
        console.error('Error fetching group data:', error);
      }
    };

    fetchGroupData();
  }, [id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target as Node)) {
        setShowOptions(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLessonOptionsClick = (lessonId: number) => {
    setShowOptions(showOptions === lessonId ? null : lessonId);
  };

  const handleScheduleChange = (lessonId: number, date: Date | null) => {
    setSchedule(prevState => ({ ...prevState, [lessonId.toString()]: date }));
  };

  const handleSaveSchedule = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const formattedSchedule = Object.keys(schedule).reduce((acc, lessonId) => {
        const date = schedule[lessonId];
        if (date) {
          acc[lessonId] = date.toISOString();
        }
        return acc;
      }, {} as { [lessonId: string]: string });

      await axios.post(`${process.env.REACT_APP_API_URL}/groups/${id}/lesson_schedules`, { schedule: formattedSchedule }, { headers });
      navigate('/admin/groups');
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  };

  const handleAddTest = (lessonId: number) => {
    setSelectedLessonId(lessonId);
    setShowTestPopup(true);
    setShowOptions(null);
  };

  const handleAddHomework = (lessonId: number) => {
    setSelectedLessonId(lessonId);
    setShowHomeworkPopup(true);
    setShowOptions(null);
  };

  const handleSaveTest = (questions: any) => {
    setTests(prevState => ({ ...prevState, [selectedLessonId!]: true }));
  };

  const handleSaveHomework = async (homework: { title: string; description: string }) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };
  
      await axios.post(
        `${process.env.REACT_APP_API_URL}/lessons/${selectedLessonId}/homework`, 
        { homework }, // Wrap the homework data inside an object with the key `homework`
        { headers }
      );
  
      setHomeworks(prevState => ({ ...prevState, [selectedLessonId!]: true }));
    } catch (error) {
      console.error('Error saving homework:', error);
    }
  };
  

  const handleTeacherChange = async (event: React.ChangeEvent<HTMLSelectElement>) => {
    const newTeacherId = parseInt(event.target.value, 10);
    setSelectedTeacher(newTeacherId);
    try {
      const token = localStorage.getItem('token');
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      await axios.put(`${process.env.REACT_APP_API_URL}/groups/${id}/update_teacher`, { teacher_id: newTeacherId }, { headers });
      const updatedGroupResponse = await axios.get<Group>(`${process.env.REACT_APP_API_URL}/groups/${id}`, { headers });
      setGroup(updatedGroupResponse.data);
      setSelectedTeacher(updatedGroupResponse.data.teacher_id);
    } catch (error) {
      console.error('Error updating teacher:', error);
    }
  };

  const handleAddStudent = async (student: Student) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      await axios.post(`${process.env.REACT_APP_API_URL}/groups/${id}/add_student`, { student_id: student.id }, { headers });
      setStudents(prevState => [...prevState, { ...student, test_results: [] }]);
    } catch (error) {
      console.error('Error adding student to group:', error);
    }
  };

  const getColor = (score: number) => {
    if (score >= 90) return '#66CCA7';
    if (score >= 75) return '#A7CC66';
    if (score >= 50) return '#CCCC66';
    return '#DE5462';
  };

  return (
    <div className={classes.container}>
      <LeftBar />
      <div className={classes.content}>
        <div className={classes.header}>
          <H1 text={`Группа: ${group?.name}`} />
          <H1 text={`Курс: ${courseTitle}`} />
          {user?.role === 'admin' && (
            <div className={classes.teacherSelect}>
              <label htmlFor="teacher">Преподаватель:</label>
              <select id="teacher" value={selectedTeacher || ''} onChange={handleTeacherChange}>
                {teachers.map(teacher => (
                  <option key={teacher.id} value={teacher.id}>
                    {teacher.full_name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        <Tab tabs={['Модули', 'Студенты', 'Результаты тестов']} activeTab={activeTab} setActiveTab={setActiveTab} />
        {activeTab === 0 ? (
          <div className={classes.modules}>
            {modules.map(module => (
              <div key={module.id} className={classes.module}>
                <h2>{module.title}</h2>
                {module.lessons.map(lesson => (
                  <div key={lesson.id} className={classes.lesson}>
                    <span>{lesson.title}</span>
                    <DatePicker
                      selected={schedule[lesson.id.toString()]}
                      onChange={(date) => handleScheduleChange(lesson.id, date)}
                      showTimeSelect
                      dateFormat="dd/MM/yyyy HH:mm"
                      timeFormat="HH:mm"
                      className={classes['date-picker']}
                    />
                    <Button className={classes['edit-button']} onClick={() => handleLessonOptionsClick(lesson.id)}>
                      Редактировать урок
                    </Button>
                    {showOptions === lesson.id && (
                      <div className={classes['options-popup']} ref={optionsRef}>
                        <div className={classes.option} onClick={() => handleAddTest(lesson.id)}>Редактировать тестирование</div>
                        <div className={classes.option} onClick={() => handleAddHomework(lesson.id)}>Редактировать домашнее задание</div>
                        <div className={classes.option} onClick={() => handleUploadFiles(lesson.id)}>Загрузить/просмотреть файлы</div>
                        <div className={classes.option} onClick={() => handleAddVideo(lesson.id)}>Добавить/изменить ссылку на видео</div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
            <Button onClick={handleSaveSchedule}>Сохранить расписание</Button>
          </div>
        ) : activeTab === 1 ? (
          <div className={classes.students}>
            <div className={classes['students-header']}>
              <h2>Список студентов</h2>
              <div className={classes['plus_button']} onClick={() => setShowStudentModal(true)}>
                <img src={plus} alt="Add student" />
              </div>
            </div>
            <div className={classes.table}>
              <div className={classes.row}>
                <H3 text={'ФИО ученика'} color='purple' />
                <H3 text={'Телефон'} color='purple' />
                <H3 text={'Почта'} color='purple' />
              </div>
              {students.map(student => (
                <div key={student.id} className={classes.row} onClick={() => navigate(`/admin/students/edit/${student.id}`)}>
                  <p className={classes.clickable}>{student.full_name}</p>
                  <p>{student.phone_number}</p>
                  <p>{student.email}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className={classes['test-results']}>
            <div className={classes.table}>
              <div className={classes.row}>
                <H3 text={'ФИО ученика'} color='purple' />
                {modules.flatMap(module => module.lessons)
                  .filter(lesson => tests[lesson.id])
                  .map(lesson => (
                    <H3 key={lesson.id} text={lesson.title} color='purple' />
                  ))}
              </div>
              {students.map(student => (
                <div key={student.id} className={classes.row}>
                  <p className={classes.clickable}>{student.full_name}</p>
                  {modules.flatMap(module => module.lessons)
                    .filter(lesson => tests[lesson.id])
                    .map(lesson => {
                      const result = student.test_results.find(tr => tr.lesson_id === lesson.id);
                      const score = result ? result.score : 0;
                      const color = getColor(score);
                      return (
                        <div key={lesson.id} className={classes.circle} style={{ backgroundColor: color }}>
                          {score}
                        </div>
                      );
                    })}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <Modal isOpen={showTestPopup} onClose={() => setShowTestPopup(false)}>
        <TestPopup lessonId={selectedLessonId} onClose={() => setShowTestPopup(false)} onSave={handleSaveTest} />
      </Modal>
      <Modal isOpen={showHomeworkPopup} onClose={() => setShowHomeworkPopup(false)}>
        <HomeworkPopup lessonId={selectedLessonId} onClose={() => setShowHomeworkPopup(false)} onSave={handleSaveHomework} />
      </Modal>
      <StudentModal
        isOpen={showStudentModal}
        onClose={() => setShowStudentModal(false)}
        onAddStudent={handleAddStudent}
        groupId={id!}
      />
      <Modal isOpen={showUploadFilesPopup} onClose={() => setShowUploadFilesPopup(false)}>
        <UploadFilesPopup lessonId={selectedLessonId} onClose={() => setShowUploadFilesPopup(false)} />
      </Modal>
      <Modal isOpen={showVideoPopup} onClose={() => setShowVideoPopup(false)}>
        <VideoPopup lessonId={selectedLessonId} onClose={() => setShowVideoPopup(false)} initialVideoUrl={selectedLessonVideoUrl} />
      </Modal>
    </div>
  );
};

export default GroupProfile;
