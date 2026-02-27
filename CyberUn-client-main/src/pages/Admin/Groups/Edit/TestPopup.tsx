// TestPopup.tsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../../../../common/components/Button';
import classes from './TestPopup.module.scss';

interface Answer {
  id?: number;
  content: string;
  correct: boolean;
  _destroy?: boolean;
}

interface Question {
  id?: number;
  question: string;
  answers: Answer[];
  correctAnswer: number | null;
  _destroy?: boolean;
}

interface TestPopupProps {
  lessonId: number | null;
  onClose: () => void;
  onSave: (questions: Question[]) => void;
}

const TestPopup: React.FC<TestPopupProps> = ({ lessonId, onClose, onSave }) => {
  const [questions, setQuestions] = useState<Question[]>([{ question: '', answers: ['', '', '', ''].map(a => ({ content: a, correct: false })), correctAnswer: null }]);

  useEffect(() => {
    const fetchTest = async () => {
      if (lessonId) {
        try {
          const token = localStorage.getItem('token');
          const headers = { Authorization: `Bearer ${token}` };
          const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/tests`, { headers });
          if (response.data) {
            const fetchedQuestions = response.data.questions.map((q: any) => ({
              id: q.id,
              question: q.content,
              answers: q.answers.map((a: any) => ({ id: a.id, content: a.content, correct: a.correct })),
              correctAnswer: q.answers.findIndex((a: any) => a.correct)
            }));
            setQuestions(fetchedQuestions);
          }
        } catch (error) {
          console.error('Error fetching test:', error);
        }
      }
    };

    fetchTest();
  }, [lessonId]);

  const handleQuestionChange = (index: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[index].question = value;
    setQuestions(newQuestions);
  };

  const handleAnswerChange = (qIndex: number, aIndex: number, value: string) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].answers[aIndex].content = value;
    setQuestions(newQuestions);
  };

  const handleAddQuestion = () => {
    setQuestions([...questions, { question: '', answers: ['', '', '', ''].map(a => ({ content: a, correct: false })), correctAnswer: null }]);
  };

  const handleRemoveQuestion = (index: number) => {
    const newQuestions = [...questions];
    newQuestions[index]._destroy = true;
    setQuestions(newQuestions);
  };

  const handleRadioChange = (qIndex: number, aIndex: number) => {
    const newQuestions = [...questions];
    newQuestions[qIndex].correctAnswer = aIndex;
    newQuestions[qIndex].answers.forEach((a, index) => {
      a.correct = index === aIndex;
    });
    setQuestions(newQuestions);
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const formattedQuestions = questions.map(q => ({
        id: q.id,
        content: q.question,
        _destroy: q._destroy,
        answers_attributes: q.answers.map(a => ({
          id: a.id,
          content: a.content,
          correct: a.correct,
          _destroy: a._destroy,
        }))
      }));

      await axios.post(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/tests`, { test: { questions_attributes: formattedQuestions } }, { headers });

      onSave(questions);
      onClose();
    } catch (error) {
      console.error('Error saving test:', error);
    }
  };

  return (
    <div className={classes.overlay}>
      <div className={classes.modal}>
        <div className={classes['popup-content']}>
          <h2>Добавить тест</h2>
          {questions.filter(q => !q._destroy).map((q, qIndex) => (
            <div key={qIndex} className={classes['question-block']}>
              <input
                type="text"
                className={classes['question-input']}
                placeholder="Введите вопрос"
                value={q.question}
                onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
              />
              <div className={classes['answers']}>
                {q.answers.map((a, aIndex) => (
                  <div key={aIndex} className={classes.answer}>
                    <input
                      type="text"
                      placeholder={`Ответ ${aIndex + 1}`}
                      value={a.content}
                      onChange={(e) => handleAnswerChange(qIndex, aIndex, e.target.value)}
                    />
                    <input
                      type="radio"
                      name={`correctAnswer-${qIndex}`}
                      checked={q.correctAnswer === aIndex}
                      onChange={() => handleRadioChange(qIndex, aIndex)}
                    />
                  </div>
                ))}
              </div>
              <Button
                className={classes['delete-button']}
                onClick={() => handleRemoveQuestion(qIndex)}
              >
                Удалить вопрос
              </Button>
            </div>
          ))}
          <Button onClick={handleAddQuestion}>Добавить вопрос</Button>
          <div className={classes['button-group']}>
            <Button onClick={handleSave}>Сохранить тест</Button>
            <Button onClick={onClose}>Закрыть</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPopup;
