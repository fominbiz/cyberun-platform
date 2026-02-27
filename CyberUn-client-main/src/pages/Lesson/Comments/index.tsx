import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import classes from './style.module.scss';
import { LeftBar } from '../../../common/components/LeftBar';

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
}

interface HomeworkSubmission {
  id: number;
  student: User;
  chat_messages: ChatMessage[];
}

export const Comments: React.FC = () => {
  const { courseSlug, sectionSlug, lessonId, homeworkId } = useParams<{ courseSlug: string; sectionSlug: string; lessonId: string; homeworkId: string }>();
  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const token = localStorage.getItem("token");
        const headers = { Authorization: `Bearer ${token}` };

        if (!homeworkId) {
          console.error('Homework ID is not defined');
          return;
        }

        console.log(`Fetching homework submissions for lesson ID: ${lessonId} and homework ID: ${homeworkId}`);

        const response = await axios.get(`${process.env.REACT_APP_API_URL}/homework_submissions?homework_id=${homeworkId}`, { headers });

        console.log("Response data:", response.data);

        setSubmissions(response.data);
      } catch (error) {
        console.error('Error fetching submissions:', error);
      }
    };

    fetchSubmissions();
  }, [lessonId, homeworkId]);

  const handleNavigate = (studentId: number) => {
    navigate(`/courses/${courseSlug}/${sectionSlug}/lessons/${lessonId}/${homeworkId}/comments/${studentId}`);
  };

  return (
    <div className={classes.container}>
      <LeftBar />

      <div className={classes.content}>
        <h1>Комментарии и ответы учеников к уроку {lessonId} (группа 1)</h1>
        <div className={classes.commentsList}>
          {submissions.map(submission => {
            const student = submission.student;

            if (!student) {
              console.warn('Student data is missing in submission:', submission);
              return null;
            }

            const lastMessage = submission.chat_messages[submission.chat_messages.length - 1];
            return (
              <div key={submission.id} className={classes.commentItem} onClick={() => handleNavigate(student.id)}>
                <img src={student.avatar_url} alt={student.full_name} className={classes.avatar} />
                <div className={classes.commentContent}>
                  <h3>{student.full_name}</h3>
                  <p>{lastMessage?.content || 'Нет сообщений'}</p>
                </div>
                <button className={classes.commentButton}>+1</button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Comments;
