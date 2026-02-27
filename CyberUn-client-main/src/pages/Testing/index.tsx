import React, { useState, useEffect } from 'react';
import axios from 'axios';
import classes from './style.module.scss';
import { Title as H1 } from '../../common/components/H1';
import { Title as H2 } from '../../common/components/H2';
import { Title as H3 } from '../../common/components/H3';
import TestingResults from '../TestingResults';
import { useAuth } from '../../services/AuthContext';

interface Answer {
  content: string;
  correct: boolean;
}

interface Question {
  id: number;
  content: string;
  answers: Answer[];
}

interface TestingProps {
  questions: Question[];
  currentQuestionIndex: number;
  onAnswer: (questionIndex: number, answerIndex: number, isCorrect: boolean) => void;
  onClose: () => void;
  correctAnswers: number;
  lessonId: string;
}

const Testing: React.FC<TestingProps> = ({ questions, currentQuestionIndex, onAnswer, onClose, correctAnswers, lessonId }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<{ [key: number]: number | null }>({});
  const [showResults, setShowResults] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    setSelectedAnswers({}); // Reset selected answers when the question changes
  }, [currentQuestionIndex]);

  const handleAnswerClick = (index: number) => {
    const currentQuestion = questions[currentQuestionIndex];
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: index
    }));
    console.log(`Question ${currentQuestionIndex + 1}: Answer ${index + 1} selected. Correct: ${currentQuestion.answers[index].correct}`);
    onAnswer(currentQuestionIndex, index, currentQuestion.answers[index].correct);

    if (currentQuestionIndex === questions.length - 1) {
      setShowResults(true);
    }
  };

  if (showResults) {
    return <TestingResults correctAnswers={correctAnswers} totalQuestions={questions.length} onClose={onClose} lessonId={lessonId} />;
  }

  if (!questions || questions.length === 0 || !questions[currentQuestionIndex]) {
    return null;
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className={classes['overlay']}>
      <div className={classes['modal']}>
        <div className={classes['testing__body']}>
          <a onClick={onClose} className={classes['testing__back']}>&#215;</a>
          <div className={classes['testing__top']}> </div>
          <div className={classes['testing__question'] + ' ' + classes['question']}>
            <H1 text='Тест по уроку' color='yellow' />

            <H3 text={`Вопрос ${currentQuestionIndex + 1} из ${questions.length}`} color='yellow' styles={{ margin: '10px 0 10px 0', fontWeight: 300 }} />
            <H2 text={currentQuestion.content} styles={{ textAlign: 'center' }} />

            {currentQuestion.answers.map((answer, index) => (
              <div
                key={index}
                className={`${classes['question__variant']} ${selectedAnswers[currentQuestion.id] === index ? classes['question__variant--selected'] : ''}`}
                onClick={() => handleAnswerClick(index)}
              >
                <span>{answer.content}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Testing;