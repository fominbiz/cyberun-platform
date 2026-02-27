import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import classes from './style.module.scss'; // Подключаем стили
import { LeftBar } from '../../../../common/components/LeftBar';
import { Button } from '../../../../common/components/Button';
import attachFile from '../../../../common/assets/icons/attach-file.svg';
import sendFile from '../../../../common/assets/icons/send-file.svg';

interface User {
  id: number;
  full_name: string;
  avatar_url?: string;
}

interface ChatMessage {
  id: number;
  content: string;
  sender: User;
  created_at: string;
  attachments: any[];
}

interface HomeworkSubmission {
  id: number;
  student: User;
  chat_messages: ChatMessage[];
}

export const HomeworkChat: React.FC = () => {
  const { courseSlug, sectionSlug, lessonId, homeworkId, studentId } = useParams<{ courseSlug: string; sectionSlug: string; lessonId: string; homeworkId: string; studentId: string }>();
  const [homeworkSubmission, setHomeworkSubmission] = useState<HomeworkSubmission | null>(null);
  const [chatContent, setChatContent] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchChat = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        const response = await axios.get(`${process.env.REACT_APP_API_URL}/homework_submissions/by_homework_and_user?homework_id=${homeworkId}&student_id=${studentId}`, { headers });

        setHomeworkSubmission(response.data);
      } catch (error) {
        console.error('Error fetching chat:', error);
      }
    };

    fetchChat();
  }, [lessonId, homeworkId, studentId]);

  const handleSendMessage = async () => {
    if (chatContent.trim() === '') return;
  
    try {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
  
      const response = await axios.post(
        `${process.env.REACT_APP_API_URL}/homework_submissions/${homeworkSubmission?.id}/add_chat_message`,
        {
          chat_message: {  // Оборачиваем content в chat_message
            content: chatContent,
            attachments: []  // Если есть вложения, их нужно будет добавить сюда
          }
        },
        { headers }
      );
  
      if (homeworkSubmission) {
        setHomeworkSubmission({
          ...homeworkSubmission,
          chat_messages: [...homeworkSubmission.chat_messages, response.data],
        });
      }
      setChatContent('');
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleGoBack = () => {
    navigate(`/courses/${courseSlug}/${sectionSlug}/lessons/${lessonId}`);
  };

  return (
    <div className={classes.container}>
      <LeftBar />

      <div className={classes.content}>
        <div className={classes.backLink} onClick={handleGoBack}>
          ← назад
        </div>
        <h1>Чат с учеником по уроку {lessonId}</h1>
        <div className={classes.lessons__chat__history}>
          {homeworkSubmission?.chat_messages.map((message) => {
            const isSender = message.sender.id === Number(studentId);
            return (
              <div
                key={message.id}
                className={`${classes.message} ${isSender ? classes['message--answer'] : ''}`}
                style={{ textAlign: isSender ? 'right' : 'left' }}
              >
                <img className={classes.message__icon} src={message.sender.avatar_url || ''} alt="" />
                <div className={classes.message__person_info}>
                  <h3 className={isSender ? classes.senderName : classes.receiverName}>{message.sender.full_name}</h3>
                  <div className={classes.message__person_text}>
                    <p>{message.content}</p>
                    {message.attachments && message.attachments.map((attachment, idx) => (
                      <a key={idx} href={attachment.url} className={classes.message__person_file}>Вложен файл.</a>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        <div className={classes.lessons__chat__input_block}>
          <input
            type="text"
            placeholder="Введите сообщение..."
            value={chatContent}
            onChange={(e) => setChatContent(e.target.value)}
            className={classes.lessons__chat__input}
          />
          <div className={classes.lessons__chat__input_functions}>
            <img className={classes.lessons__chat__attach_file} src={attachFile} alt="Attach" />
            <img className={classes.lessons__chat__send_file} src={sendFile} alt="Send" onClick={handleSendMessage} />
          </div>
        </div>

        <div className={classes.button_group}>
          <Button>Принять домашнее задание</Button>
          <Button>Выставить оценку за урок</Button>
        </div>
      </div>
    </div>
  );
};

export default HomeworkChat;
