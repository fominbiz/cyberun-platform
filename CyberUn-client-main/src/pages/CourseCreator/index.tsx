import React, { useState, useEffect } from 'react';
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import classes from './style.module.scss';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../services/AuthContext';

interface ParentCourse {
  id: number;
  title: string;
}

export const CourseCreator: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [step, setStep] = useState(1);
  const [modules, setModules] = useState<string[]>(['']);
  const [courseSlug, setCourseSlug] = useState<string | null>(null);
  const [sectionSlugs, setSectionSlugs] = useState<string[]>([]);
  const [lessons, setLessons] = useState<string[][]>([]);
  const [parentCourses, setParentCourses] = useState<ParentCourse[]>([]);
  const [selectedParentCourse, setSelectedParentCourse] = useState<number | null>(null);

  const [initialData, setInitialData] = useState({ title, startDate, endDate, subject, description, modules: [...modules] });

  useEffect(() => {
    if (user?.role === 'teacher') {
      const fetchParentCourses = async () => {
        try {
          const token = localStorage.getItem("token");
          const headers = {
            Authorization: `Bearer ${token}`,
          };
          const response = await axios.get<ParentCourse[]>(`${process.env.REACT_APP_API_URL}/courses/parent_courses`, { headers });
          setParentCourses(response.data);
        } catch (error) {
          console.error('Error fetching parent courses:', error);
        }
      };
      fetchParentCourses();
    }
  }, [user]);

  const hasCourseDataChanged = () => {
    return title !== initialData.title || startDate !== initialData.startDate || endDate !== initialData.endDate || subject !== initialData.subject || description !== initialData.description || modules.toString() !== initialData.modules.toString();
  };

  const createOrUpdateCourse = async () => {
    const token = localStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    if (!courseSlug) {
      // Create course if it doesn't exist
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/courses`, {
        title,
        start_date: startDate,
        end_date: endDate,
        subject,
        description,
        parent_course_id: selectedParentCourse,
      }, { headers });
      setCourseSlug(response.data.slug);  // Set the new slug after creation
      setInitialData({ title, startDate, endDate, subject, description, modules: [...modules] });
    } else if (hasCourseDataChanged()) {
      // Update course if data has changed
      const response = await axios.patch(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}`, {
        title,
        start_date: startDate,
        end_date: endDate,
        subject,
        description,
      }, { headers });
      setCourseSlug(response.data.slug);  // Update the slug after the title change
      setInitialData({ title, startDate, endDate, subject, description, modules: [...modules] });
    }
  };

  const handleNextStep = async () => {
    if (step === 1) {
      await createOrUpdateCourse();
      setStep(2);
    } else if (step === 2) {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        if (sectionSlugs.length === 0) {
          const response = await axios.post(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections`, {
            sections: modules.map(module => ({ title: module }))
          }, { headers });
          const createdModules = response.data;
          const moduleSlugs = createdModules.map((module: { slug: string }) => module.slug);
          setSectionSlugs(moduleSlugs);
          setLessons(Array.from({ length: moduleSlugs.length }, () => []));
        }
        setStep(3);
      } catch (error) {
        console.error('Error creating modules:', error);
      }
    } else {
      await handleSaveLessons();
    }
  };

  const handleSaveLessons = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const lessonsData = lessons.flatMap((lessonArray, moduleIndex) => (
        lessonArray.map((lesson) => ({
          title: lesson,
          section_slug: sectionSlugs[moduleIndex],
        }))
      ));

      const requestData = { lessons: lessonsData };
      await axios.post(`${process.env.REACT_APP_API_URL}/lessons`, requestData, { headers });
      navigate(`/courses/${courseSlug}`);  // Use the updated slug here
    } catch (error) {
      console.error('Error creating lessons:', error);
    }
  };

  const handlePreviousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleModuleChange = (index: number, value: string) => {
    const newModules = [...modules];
    newModules[index] = value;
    setModules(newModules);
  };

  const handleAddModule = () => {
    setModules([...modules, '']);
    setLessons([...lessons, []]);
  };

  const handleRemoveModule = (index: number) => {
    const newModules = modules.filter((_, i) => i !== index);
    setModules(newModules);
  };

  const handleLessonChange = (moduleIndex: number, lessonIndex: number, value: string) => {
    const newLessons = [...lessons];
    newLessons[moduleIndex][lessonIndex] = value;
    setLessons(newLessons);
  };

  const handleAddLesson = (moduleIndex: number) => {
    const newLessons = [...lessons];
    newLessons[moduleIndex] = [...newLessons[moduleIndex], ''];
    setLessons(newLessons);
  };

  const handleRemoveLesson = (moduleIndex: number, lessonIndex: number) => {
    const newLessons = [...lessons];
    newLessons[moduleIndex] = newLessons[moduleIndex].filter((_, index) => index !== lessonIndex);
    setLessons(newLessons);
  };

  const handleStartDateChange = (date: Date | null) => {
    setStartDate(date);
  };

  const handleEndDateChange = (date: Date | null) => {
    setEndDate(date);
  };

  const renderLessonInputs = () => {
    return modules.map((module, moduleIndex) => (
      <div key={moduleIndex}>
        <h3>Модуль {moduleIndex + 1}:</h3>
        {lessons[moduleIndex].map((lesson, lessonIndex) => (
          <div className={classes['courses__input-row']} key={lessonIndex}>
            <input
              type="text"
              placeholder={`Урок ${lessonIndex + 1}`}
              value={lesson}
              onChange={(e) => handleLessonChange(moduleIndex, lessonIndex, e.target.value)}
            />
            {lessonIndex !== 0 && (
              <button className={`${classes['plus-minus-button']}`} type="button" onClick={() => handleRemoveLesson(moduleIndex, lessonIndex)}>
                -
              </button>
            )}
          </div>
        ))}
        <button className={`${classes['plus-minus-button']}`} type="button" onClick={() => handleAddLesson(moduleIndex)}>
          +
        </button>
      </div>
    ));
  };

  const renderModulesInputs = () => {
    return modules.map((module, index) => (
      <div className={classes['courses__input-row']} key={index}>
        <input
          type="text"
          placeholder={`Модуль ${index + 1}`}
          value={module}
          onChange={(e) => handleModuleChange(index, e.target.value)}
        />
        {index === modules.length - 1 ? (
          <button className={`${classes['plus-minus-button']}`} type="button" onClick={handleAddModule}>
            +
          </button>
        ) : (
          <button className={`${classes['plus-minus-button']}`} type="button" onClick={() => handleRemoveModule(index)}>
            -
          </button>
        )}
      </div>
    ));
  };

  const renderContent = () => {
    switch (step) {
      case 1:
        return (
          <div>
            {user?.role === 'teacher' && (
              <div className={classes['courses__input-row']}>
                <label htmlFor="parent-course">Родительский курс:</label>
                <select
                  id="parent-course"
                  value={selectedParentCourse || ''}
                  onChange={(e) => setSelectedParentCourse(parseInt(e.target.value, 10))}
                >
                  <option value="">Выберите родительский курс</option>
                  {parentCourses.map((course) => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>
            )}
            <div className={classes['courses__input-row']}>
              <input
                type="text"
                placeholder="Название курса"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className={classes['courses__input-row']}>
              <DatePicker
                selected={startDate}
                onChange={handleStartDateChange}
                placeholderText="Начало курса"
                dateFormat="dd/MM/yyyy"
              />
              <DatePicker
                selected={endDate}
                onChange={handleEndDateChange}
                placeholderText="Окончание курса"
                dateFormat="dd/MM/yyyy"
              />
              <input
                type="text"
                placeholder="Предмет"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className={classes['courses__input-row']}>
              <textarea
                placeholder="Описание курса"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        );
      case 2:
        return (
          <div>
            {renderModulesInputs()}
          </div>
        );
      case 3:
        return (
          <div>
            {renderLessonInputs()}
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`${classes.container} ${classes.courses}`}>
      <LeftBar />
      <div className={classes['courses__body']}>
        <H1 text={step === 1 ? 'Редактор курса' : step === 2 ? 'Добавление модулей' : 'Добавление уроков'} />
        <form>
          {renderContent()}
          <div className={classes['button-group']}>
            {step > 1 && (
              <button type="button" className={classes['button']} onClick={handlePreviousStep}>
                Назад
              </button>
            )}
            <button type="button" className={classes['button']} onClick={handleNextStep}>
              {step === 1 ? 'Далее' : step === 2 ? 'Сохранить и перейти к урокам' : 'Сохранить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CourseCreator;
