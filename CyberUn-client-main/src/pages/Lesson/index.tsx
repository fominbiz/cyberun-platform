import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import classes from './style.module.scss';
import { LeftBar } from '../../common/components/LeftBar';
import { Title as H1 } from '../../common/components/H1';
import { Title as H3 } from '../../common/components/H3';
import { Title as H4 } from '../../common/components/H4';
import { CourseBlock } from '../../common/components/CourseBlock';
import Editor from '../../common/components/Editor';
import { EditorData } from '../../types/editorjs';
import { useAuth } from '../../services/AuthContext';
import EditorJSHTML from 'editorjs-html';
import { format } from 'date-fns';
import Testing from '../Testing';
import TestingResults from '../TestingResults';
import attachFile from '../../common/assets/icons/attach-file.svg';
import sendFile from '../../common/assets/icons/send-file.svg';
import { Button } from '../../common/components/Button';
import downloadIcon from '../../common/assets/icons/download-icon.svg';
import ReactPlayer from 'react-player';

const tableParser = (block: { data: { content: any; }; }) => {
  const tableData = block.data.content;
  const tableHtml = `
    <table>
      ${tableData.map((row: any[]) => `
        <tr>
          ${row.map((cell: any) => `<td>${cell}</td>`).join('')}
        </tr>`).join('')}
    </table>
  `;
  return tableHtml;
};

const defaultAvatar = '/avatar.png'; // Путь к аватару по умолчанию

const paragraphParser = (block: { data: { text: any; }; }) => {
  return `<p>${block.data.text}</p>`;
};

const headerParser = (block: { data: { level: any; text: any; }; }) => {
  return `<h${block.data.level}>${block.data.text}</h${block.data.level}>`;
};

const listParser = (block: { data: { style: string; items: any[]; }; }) => {
  const type = block.data.style === 'unordered' ? 'ul' : 'ol';
  const items = block.data.items.map((item: any) => `<li>${item}</li>`).join('');
  return `<${type}>${items}</${type}>`;
};

const quoteParser = (block: { data: { text: any; caption: any; }; }) => {
  return `<blockquote>${block.data.text} - <cite>${block.data.caption}</cite></blockquote>`;
};

const embedParser = (block: { data: { embed: any; }; }) => {
  return `<div class="embed"><iframe src="${block.data.embed}" frameborder="0" allowfullscreen></iframe></div>`;
};

const imageParser = (block: { data: { file: { url: any; }; caption: any; }; }) => {
  return `<img src="${block.data.file.url}" alt="${block.data.caption}" title="${block.data.caption}" />`;
};

const codeParser = (block: { data: { code: any; }; }) => {
  return `<pre><code>${block.data.code}</code></pre>`;
};

const checklistParser = (block: { data: { items: any[]; }; }) => {
  const items = block.data.items.map((item: any) => `<li><input type="checkbox" disabled ${item.checked ? 'checked' : ''} /> ${item.text}</li>`).join('');
  return `<ul>${items}</ul>`;
};

const editorjsHTML = EditorJSHTML({
  table: tableParser,
  paragraph: paragraphParser,
  header: headerParser,
  list: listParser,
  quote: quoteParser,
  embed: embedParser,
  image: imageParser,
  code: codeParser,
  checklist: checklistParser,
});

interface User {
  id: number;
  full_name: string;
  role: string;
  avatar_url?: string;
}

interface NearbyLessons {
  current: Lesson;
  previous: Lesson | null;
  next: Lesson | null;
}

interface Lesson {
  id: number;
  title: string;
  content: EditorData;
  section_slug: string;
  section: {
    course: {
      title: string;
    };
    slug: string;
  };
}

interface LessonSchedule {
  lesson_id: number;
  scheduled_at: string;
  group: {
    id: number;
    course: {
      id: number;
      title: string;
      description: string;
      slug: string;
    };
  };
}

interface Homework {
  id: number;
  title: string;
  description: string;
}

interface HomeworkSubmission {
  id: number;
  status: string;
  attachments: any[];
  chat_messages: ChatMessage[];
}

interface ChatMessage {
  id: number;
  content: string;
  sender: User;
  created_at: string;
  attachments: any[];
}

interface FileDetail {
  filename: string;
  url: string;
}


const Lesson: React.FC = () => {
  const { user } = useAuth();
  const location = useLocation();
  const { courseSlug, sectionSlug, lessonId } = useParams<{ courseSlug: string; sectionSlug: string; lessonId: string }>();
  const [lessonData, setLessonData] = useState<EditorData | null>(null);
  const [nearbyLessons, setNearbyLessons] = useState<NearbyLessons | null>(null);
  const [lessonSchedules, setLessonSchedules] = useState<LessonSchedule[]>([]);
  const [courseTitle, setCourseTitle] = useState(location.state?.courseName || '');
  const [lessonTitle, setLessonTitle] = useState('');
  const [sectionTitle, setSectionTitle] = useState('');
  const [showTest, setShowTest] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [testQuestions, setTestQuestions] = useState<any[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [homework, setHomework] = useState<Homework | null>(null);
  const [homeworkSubmission, setHomeworkSubmission] = useState<HomeworkSubmission | null>(null);
  const [homeworkId, setHomeworkId] = useState<string | null>(null);
  const [chatContent, setChatContent] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [attachments, setAttachments] = useState<File[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<FileDetail[]>([]);
  const [videoUrl, setVideoUrl] = useState<string>('');


  const clearChatHistory = () => {
    setChatMessages([]);
  };
  

  const shortenFileName = (filename: string | any[], maxLength = 15) => {
    if (filename.length <= maxLength) return filename;
    const start = filename.slice(0, Math.ceil(maxLength / 2));
    const end = filename.slice(-Math.floor(maxLength / 2));
    return `${start}...${end}`;
  };

  const navigate = useNavigate();

  const fetchLesson = useCallback(async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections/${sectionSlug}/lessons/${id}`, { headers });

      const content = response.data.content;
      const formattedContent = {
        time: content?.time || Date.now(),
        blocks: content?.blocks || [],
        version: content?.version || '2.29.1',
      };

      setLessonData(formattedContent);
      setVideoUrl(response.data.video_url || '');
      
      // Устанавливаем названия урока и модуля
      setLessonTitle(response.data.title);
      setSectionTitle(response.data.section.title);

      // Обновляем список файлов
      if (response.data.files) {
        const filesWithNames = response.data.files.map((file: { url: string }) => {
          const urlParts = file.url.split('/');
          const filename = urlParts[urlParts.length - 1].split('?')[0]; // Извлекаем имя файла из URL
          return { filename, url: file.url };
        });
        setUploadedFiles(filesWithNames);
      }
    } catch (error) {
      console.error('Error fetching lesson:', error);
    }
  }, [courseSlug, sectionSlug]);

  useEffect(() => {
    if (lessonId) {
      fetchLesson(lessonId);
    }
  }, [lessonId, fetchLesson]);

  const fetchHomework = useCallback(async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      console.log(`Fetching homework for lessonId: ${id}`);
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${id}/homework`, { headers });

      const homework = response.data.homework || null;
      setHomework(homework);

      if (homework) {
        setHomeworkId(homework.id); // Сохраните homeworkId в состояние
      }

      console.log("Homework fetched:", homework);
    } catch (error) {
      console.error('Error fetching homework:', error);
      setHomework(null);
    }
  }, []);

  const fetchHomeworkSubmission = useCallback(async () => {
    if (lessonId && homework) {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/homework_submissions/by_homework_and_user?homework_id=${homework.id}`, { headers });

        if (response.data) {
          setHomeworkSubmission(response.data);
          setChatMessages(response.data.chat_messages || []);
        } else {
          setHomeworkSubmission(null);
        }
      } catch (error) {
        console.error('Error fetching homework submission:', error);
        setHomeworkSubmission(null);
      }
    }
  }, [lessonId, homework]);

  const fetchNearbyLessons = useCallback(async (id: string) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      console.log(`Fetching nearby lessons with id: ${id}, courseSlug: ${courseSlug}, sectionSlug: ${sectionSlug}`);

      const response = await axios.get(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections/${sectionSlug}/lessons/${id}/nearby`, { headers });
      setNearbyLessons(response.data);

      console.log('Nearby Lessons:', response.data);
    } catch (error) {
      console.error('Error fetching nearby lessons:', error);
    }
  }, [courseSlug, sectionSlug]);

  const fetchLessonSchedules = useCallback(async () => {
    if (user) {
      try {
        const token = localStorage.getItem("token");
        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const response = await axios.get<LessonSchedule[]>(`${process.env.REACT_APP_API_URL}/lesson_schedules`, { headers });
        console.log('Fetched lesson schedules:', response.data);
        setLessonSchedules(response.data);
      } catch (error) {
        console.error('Error fetching lesson schedules:', error);
      }
    }
  }, [user]);

  useEffect(() => {
    // Очистка истории чата и поля ввода при смене урока
    setChatMessages([]);
    setChatContent('');
    setAttachments([]);
  }, [lessonId]);

  useEffect(() => {
    if (lessonId) {
      console.log("Fetching lesson and homework data for lessonId:", lessonId);

      // Fetch lesson and homework data together
      const fetchLessonAndHomework = async () => {
        await fetchLesson(lessonId);
        await fetchHomework(lessonId);
      };
      clearChatHistory();  
      fetchLessonAndHomework();
      fetchNearbyLessons(lessonId);
      fetchLessonSchedules();
    }
  }, [lessonId, fetchLesson, fetchHomework, fetchNearbyLessons, fetchLessonSchedules]);

  useEffect(() => {
    if (homework && lessonId) {
      console.log("Fetching homework submission data for homeworkId:", homework.id);
      fetchHomeworkSubmission();
    }
  }, [homework, lessonId, fetchHomeworkSubmission]);

  const handleSave = async (data: EditorData) => {
    setLessonData(data);

    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      await axios.put(`${process.env.REACT_APP_API_URL}/courses/${courseSlug}/sections/${sectionSlug}/lessons/${lessonId}`, {
        lesson: {
          content: data,
        },
      }, { headers });

      console.log("Lesson content saved.");
    } catch (error) {
      console.error('Error updating lesson:', error);
    }
  };

  

  const handleChatSubmit = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };

      let submissionResponse;

      if (!homeworkSubmission && homework) {
        console.log("No homework submission found, creating one...");
        submissionResponse = await axios.post(`${process.env.REACT_APP_API_URL}/homework_submissions`, {
          homework_id: homework.id,
          status: 'need_review',
        }, { headers });

        setHomeworkSubmission(submissionResponse.data);
        console.log("Homework submission created:", submissionResponse.data);
      }

      const submissionId = homeworkSubmission?.id || submissionResponse?.data?.id;
      console.log("Using homework submission ID:", submissionId);

      if (submissionId) {
        const formData = new FormData();
        formData.append('chat_message[content]', chatContent);

        attachments.forEach((file) => {
          formData.append('chat_message[attachments][]', file);
        });

        const chatMessageResponse = await axios.post(`${process.env.REACT_APP_API_URL}/homework_submissions/${submissionId}/add_chat_message`, formData, {
          headers: {
            ...headers,
            'Content-Type': 'multipart/form-data',
          },
        });

        setChatMessages([...chatMessages, chatMessageResponse.data]);
        setChatContent(''); // Очистка поля ввода текста
        setAttachments([]); // Очистка списка вложений

        console.log("Chat message sent:", chatMessageResponse.data);
      } else {
        console.error('No homework submission found or created.');
      }
    } catch (error) {
      console.error('Error sending chat message:', error);
    }
  };


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      const validFiles = selectedFiles.filter(file => file.size <= 5 * 1024 * 1024); // Фильтрация файлов по размеру

      if (validFiles.length !== selectedFiles.length) {
        alert("Некоторые файлы превышают допустимый размер 5MB и были отклонены.");
      }

      setAttachments([...attachments, ...validFiles]);
    }
  };

  const renderHTML = (data: EditorData) => {
    const html = editorjsHTML.parse(data);
    return <div style={{ fontSize: '18px' }} dangerouslySetInnerHTML={{ __html: html.join('') }} />;
  };

  const getFormattedDate = (id: number) => {
    const schedule = lessonSchedules.find(ls => ls.lesson_id === id);
    if (schedule) {
      return format(new Date(schedule.scheduled_at), 'dd/MM/yyyy HH:mm');
    }
    return '';
  };

  const previousLessonLink = useMemo(() => {
    if (nearbyLessons?.previous) {
      return `/courses/${courseSlug}/${nearbyLessons.previous.section.slug}/lessons/${nearbyLessons.previous.id}`;
    }
    return null;
  }, [nearbyLessons, courseSlug]);

  const nextLessonLink = useMemo(() => {
    if (nearbyLessons?.next) {
      return `/courses/${courseSlug}/${nearbyLessons.next.section.slug}/lessons/${nearbyLessons.next.id}`;
    }
    return null;
  }, [nearbyLessons, courseSlug]);

  const handleNextLessonClick = async () => {
    clearChatHistory();
    setCurrentQuestionIndex(0);
    setCorrectAnswers(0);

    if (user?.role === 'teacher') {
      if (nextLessonLink) {
        navigate(nextLessonLink);
      }
      return;
    }

    if (lessonId) {
      try {
        const token = localStorage.getItem('token');
        const headers = { Authorization: `Bearer ${token}` };

        const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/tests`, { headers });

        if (response.status === 404) {
          console.log(`Navigating to next lesson: ${nextLessonLink}`);
          navigate(nextLessonLink!);
        } else if (response.data.questions && response.data.questions.length > 0) {
          setTestQuestions(response.data.questions);
          setShowTest(true);
        } else {
          console.log(`Navigating to next lesson: ${nextLessonLink}`);
          setShowTest(false);
          navigate(nextLessonLink!);
        }
      } catch (error) {
        console.error('Error fetching test:', error);
        console.log(`Navigating to next lesson: ${nextLessonLink}`);
        navigate(nextLessonLink!);
      }
    }
  };

  const handleAnswerQuestion = (questionIndex: number, answerIndex: number, isCorrect: boolean) => {
    console.log(`Answering question ${questionIndex + 1}: Answer ${answerIndex + 1} is ${isCorrect ? 'correct' : 'incorrect'}`);
    if (isCorrect) {
      setCorrectAnswers((prev) => prev + 1);
    }
    const nextQuestionIndex = questionIndex + 1;
    if (nextQuestionIndex < testQuestions.length) {
      setCurrentQuestionIndex(nextQuestionIndex);
    } else {
      console.log(`Test completed. Correct answers: ${correctAnswers + (isCorrect ? 1 : 0)} out of ${testQuestions.length}`);
      setShowResults(true);
      setShowTest(false);
    }
  };

  const handleCloseTest = () => {
    setShowTest(false);
  };

  const handleCloseResults = () => {
    setShowResults(false);
    if (nextLessonLink) {
      navigate(nextLessonLink);
    }
  };

  return (
    <div className={`${classes.container} ${classes.lessons}`}>
      <LeftBar />

      <div className={classes.lessons__body}>
        <div className={classes.lessons__courseTitle}>
          <H1 text="Курс:" />
        </div>

        <div className={classes.lessons__courseName}>
          <H1 text={courseTitle} color="red" />
        </div>

        <div className={classes.lessons__lessonTitle}>
          <H1 text={`Урок: ${lessonTitle}`} />
        </div>

        <div className={classes.lessons__sectionTitle}>
          <H1 text={`Модуль: ${sectionTitle}`} />
        </div>

        <div className={classes.lessons__description}>
          {lessonData && (
            user?.role === 'student' || user?.role === 'parents' ? (
              renderHTML(lessonData)
            ) : (
              <Editor data={lessonData} handleSave={handleSave} />
            )
          )}
        </div>
        
        {videoUrl && (
          <div className={classes.lessons__video}>
            <ReactPlayer url={videoUrl} controls width="100%" className={classes.reactPlayer} />
          </div>
        )}

        {uploadedFiles.length > 0 && (
          <div className={classes.lessons__files}>
            <H1 text="Дополнительные материалы" />
            <div className={classes.filesContainer}>
              {uploadedFiles.map((file, index) => (
                <a href={file.url} key={index} target="_blank" rel="noopener noreferrer" className={classes.fileLink}>
                  <div className={classes.fileIcon}>
                    <img src={downloadIcon} alt="Download" />
                  </div>
                  <div className={classes.fileName}>{file.filename}</div>
                </a>
              ))}
            </div>
          </div>
        )}

        {homework && (
          <div className={classes.lessons__homework}>
            <h2>Домашнее задание</h2>
            <h3>{homework.title}</h3>
            <p>{homework.description}</p>
          </div>
        )}

        {(user?.role === 'teacher') && (
          <Button
            onClick={() => navigate(`/courses/${courseSlug}/${sectionSlug}/lessons/${lessonId}/${homeworkId}/comments`)}
          >
            Комментарии и ответы
          </Button>
        )}

        {(user?.role === 'student' || user?.role === 'parents') && (
          <div className={classes.lessons__chat}>
            <h2>История сообщений</h2>
            <div className={classes['lessons__chat__history']}>
              {chatMessages.map((message, index) => {
                const isSender = message.sender.id === user?.id;
                return (
                  <div
                    key={index}
                    className={`${classes['message']} ${isSender ? classes['message--answer'] : ''}`}
                  >
                    <img
                      className={classes['message__icon']}
                      src={message.sender.avatar_url || defaultAvatar}
                      alt={message.sender.full_name}
                    />
                    <div className={classes['message__person-info']}>
                      <H3 text={message.sender.full_name || 'Unknown'} color={isSender ? 'purple' : 'yellow'} />
                      <div className={classes['message__person-text']}>
                        <H3 text={message.content} color='black' />
                        <div className={classes.attachments}>
                          {message.attachments && message.attachments.map((attachment, idx) => (
                            <div key={idx} className={classes.attachment}>
                              <img src={downloadIcon} alt="Attachment" className={classes.attachmentIcon} />
                              <a href={attachment.url} download target="_blank" rel="noopener noreferrer" className={classes.attachmentLink}>
                                Вложен файл
                              </a>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className={classes['lessons__chat__input-block']}>
              <input
                className={classes['lessons__chat__input']}
                type="text"
                placeholder='Введите сообщение или ответ на задание'
                value={chatContent}
                onChange={(e) => setChatContent(e.target.value)}
              />
              <div className={classes['lessons__chat__input-functions']}>
                <label htmlFor="file-upload">
                  <img className={classes['lessons__chat__attach-file']} src={attachFile} alt="Attach" />
                </label>
                <input
                  id="file-upload"
                  type="file"
                  multiple
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
                <img
                  className={classes['lessons__chat__send-file']}
                  src={sendFile}
                  alt="Send"
                  onClick={handleChatSubmit}
                />
              </div>
            </div>
          </div>
        )}

        <div className={classes['lessons__near-lessons'] + ' ' + classes['near-lessons']}>
          {previousLessonLink && (
            <div className={classes['near-lessons__previous']}>
              <H1 text="Предыдущий урок" />
              <CourseBlock
                title={nearbyLessons?.previous?.title || ''}
                subtitle={nearbyLessons?.previous?.title || ''}
                date={getFormattedDate(nearbyLessons!.previous!.id)}
                styles={{
                  background: 'linear-gradient(273.48deg, #EE5D5D -26.77%, #FE6356 97.74%)',
                  margin: '10px 0 0 0',
                }}
                onClick={() => {
                  console.log(`Navigating to previous lesson: ${previousLessonLink}`);
                  navigate(previousLessonLink);
                }}
              />
            </div>
          )}
          {nextLessonLink && (
            <div className={classes['near-lessons__next']}>
              <H1 text="Следующий урок" />
              <CourseBlock
                title={nearbyLessons?.next?.title || ''}
                subtitle={nearbyLessons?.next?.title || ''}
                date={getFormattedDate(nearbyLessons!.next!.id)}
                styles={{
                  background: 'linear-gradient(273.48deg, #EE5D5D -26.77%, #FE6356 97.74%)',
                  margin: '10px 0 0 0',
                }}
                onClick={handleNextLessonClick}
              />
            </div>
          )}
        </div>

        {(user?.role === 'student' || user?.role === 'parents') && (
          <div className={classes['modules__passed-lessons'] + ' ' + classes['passed-lessons']}>
            <H1 text="Пройденные уроки" />
            <div className={classes['passed-lessons__lessons']}>
              {nearbyLessons?.previous && (
                <CourseBlock
                  title={nearbyLessons.previous?.title || ''}
                  subtitle={nearbyLessons.previous?.title || ''}
                  date={getFormattedDate(nearbyLessons.previous.id)}
                  styles={{
                    background: '#faafac',
                    margin: '10px 0 0 0',
                  }}
                />
              )}
            </div>
          </div>
        )}
      </div>

      {showTest && (
        <Testing
          questions={testQuestions}
          lessonId={lessonId!}
          currentQuestionIndex={currentQuestionIndex}
          onAnswer={handleAnswerQuestion}
          onClose={handleCloseTest}
          correctAnswers={correctAnswers}
        />
      )}

      {showResults && (
        <TestingResults
          correctAnswers={correctAnswers}
          lessonId={lessonId!}
          totalQuestions={testQuestions.length}
          onClose={handleCloseResults}
        />
      )}
    </div>
  );
};

export default React.memo(Lesson);
