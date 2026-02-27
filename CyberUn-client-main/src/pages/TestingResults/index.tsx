import React, { useEffect } from 'react';
import axios from 'axios';
import classes from './style.module.scss';
import { Title as H1 } from '../../common/components/H1';
import { useAuth } from '../../services/AuthContext';

interface TestingResultsProps {
  correctAnswers: number;
  totalQuestions: number;
  onClose: () => void;
  lessonId: string;
}

const TestingResults: React.FC<TestingResultsProps> = ({ correctAnswers, totalQuestions, onClose, lessonId }) => {
  const { user } = useAuth();

  useEffect(() => {
    const saveTestResults = async () => {
      if (user?.role === 'student') {
        try {
          const token = localStorage.getItem('token');
          const headers = { Authorization: `Bearer ${token}` };

          await axios.post(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/tests/evaluate`, {
            correct_answers: correctAnswers,
            total_questions: totalQuestions,
          }, { headers });
        } catch (error) {
          console.error('Error saving test results:', error);
        }
      }
    };

    saveTestResults();
  }, [correctAnswers, totalQuestions, lessonId, user]);

  return (
    <div className={classes['overlay']}>
      <div className={classes['modal']}>
        <div className={classes['results__body']}>
          <div></div>
          <div className={classes['results__info']}>
            <div className={classes['results__right-number']}>{correctAnswers}</div>
            <h3>{correctAnswers} правильных ответов из {totalQuestions}</h3>
            <H1 text='Ты молодец!' />
            <a onClick={onClose} className={classes['results__ending-button']}>Завершить тест</a>
          </div>
          <div></div>
        </div>
      </div>
    </div>
  );
};

export default TestingResults;