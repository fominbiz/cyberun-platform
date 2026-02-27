import React, { useState, useEffect } from 'react';
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import classes from './style.module.scss';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import "react-datepicker/dist/react-datepicker.css";
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../services/AuthContext';

interface ParentCourse {
  id: number;
  title: string;
}

interface CourseData {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  subject: string;
  description: string;
  sections: { title: string; slug: string; lessons: { title: string }[] }[];
}

export const CourseEditor: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { courseSlug: initialCourseSlug } = useParams<{ courseSlug: string }>();

  const [courseSlug, setCourseSlug] = useState(initialCourseSlug || '');
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [step, setStep] = useState(1);
  const [modules, setModules] = useState<string[]>(['']);
  const [sectionSlugs, setSectionSlugs] = useState<string[]>([]);
  const [lessons, setLessons] = useState<string[][]>([]);
  const [parentCourses, setParentCourses] = useState<ParentCourse[]>([]);
  const [selectedParentCourse, setSelectedParentCourse] = useState<number | null>(null);

  useEffect(() => {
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

    const fetchCourseData = async () => {
      if (courseSlug) {
        try {
          const token = localStorage.getItem("token");
          const headers = {
            Authorization: `Bearer ${token}`,
          };

          const response = await axios.get<CourseData>(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}`, { headers });
          const courseData = response.data;

          setTitle(courseData.title);
          setStartDate(new Date(courseData.start_date));
          setEndDate(new Date(courseData.end_date));
          setSubject(courseData.subject);
          setDescription(courseData.description);

          setModules(courseData.sections.map(section => section.title));
          setLessons(courseData.sections.map(section => section.lessons.map(lesson => lesson.title)));
          setSectionSlugs(courseData.sections.map(section => section.slug));
        } catch (error) {
          console.error('Error fetching course data:', error);
        }
      }
    };

    fetchParentCourses();
    fetchCourseData();
  }, [user, courseSlug]);

  const createCourse = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await axios.post(`${process.env.REACT_APP_API_URL}/courses`, {
        title,
        start_date: startDate,
        end_date: endDate,
        subject,
        description,
        parent_course_id: selectedParentCourse
      }, { headers });
      console.log('Course created:', response.data.slug);
      setCourseSlug(response.data.slug);
      setSectionSlugs(response.data.sections.map((section: { slug: string }) => section.slug));
    } catch (error) {
      console.error('Error creating course:', error);
    }
  };

  const updateCourse = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await axios.patch(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}`, {
        title,
        start_date: startDate,
        end_date: endDate,
        subject,
        description
      }, { headers });
      console.log('Course updated:', response.data.slug);

      // Обновляем slug в состоянии, чтобы использовать его при дальнейшем редактировании
      setCourseSlug(response.data.slug);
    } catch (error) {
      console.error('Error updating course:', error);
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
    const newLessons = lessons.filter((_, i) => i !== index);
    setLessons(newLessons);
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

  const handlePreviousStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSaveSections = async () => {
    const token = localStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const sectionsData = modules.map((module, index) => ({
      title: module,
      slug: sectionSlugs[index] || undefined, // существующий slug или undefined для новых секций
    }));

    const requestData = { sections: sectionsData };

    try {
      if (courseSlug) {
        // Обновление существующих секций
        const response = await axios.patch(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/update_sections`, requestData, { headers });
        console.log('Sections updated:', response.data);

        // Обновляем slugs в случае, если были созданы новые секции
        const updatedSections = response.data.sections;
        setSectionSlugs(updatedSections.map((section: { slug: string }) => section.slug));
      } else {
        // Создание новых секций
        const response = await axios.post(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections`, requestData, { headers });
        console.log('Sections created:', response.data);

        // Обновляем slugs для созданных секций
        const createdModules = response.data.sections;
        const moduleSlugs = createdModules.map((section: { slug: string }) => section.slug);
        setSectionSlugs(moduleSlugs);
      }
    } catch (error) {
      console.error('Error saving sections:', error);
    }
  };


  const handleSaveLessons = async () => {
    const token = localStorage.getItem("token");
    const headers = {
      Authorization: `Bearer ${token}`,
    };

    // Группируем уроки по секциям, чтобы отправлять их в нужной структуре
    const lessonsData = sectionSlugs.map((sectionSlug, moduleIndex) => ({
      section_slug: sectionSlug,
      lessons: lessons[moduleIndex].map(lesson => ({ title: lesson }))
    }));

    const requestData = { sections: lessonsData };

    try {
      if (courseSlug) {
        const response = await axios.patch(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/update_lessons`, requestData, { headers });
        console.log('Lessons updated:', response.data);
        navigate(`/courses/${courseSlug}`);
      } else {
        const response = await axios.post(`${process.env.REACT_APP_API_URL}/lessons`, requestData, { headers });
        console.log('Lessons created:', response.data);
      }
    } catch (error) {
      console.error('Error saving lessons:', error);
    }
  };


  const handleNextStep = async () => {
    if (step === 1) {
      if (courseSlug) {
        await updateCourse();
      } else {
        await createCourse();
      }
      setStep(2);
    } else if (step === 2) {
      await handleSaveSections();
      setStep(3);
    } else {
      await handleSaveLessons();
    }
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

  const handleStartDateChange = (date: Date | null) => {
    setStartDate(date);
  };

  const handleEndDateChange = (date: Date | null) => {
    setEndDate(date);
  };

  const renderContent = () => {
    switch (step) {
      case 1:
        return (
          <div>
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

export default CourseEditor;
