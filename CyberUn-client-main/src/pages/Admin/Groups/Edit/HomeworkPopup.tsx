import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../../../../common/components/Button';
import classes from './HomeworkPopup.module.scss';

interface HomeworkPopupProps {
  lessonId: number | null;
  onClose: () => void;
  onSave: (homework: { title: string; description: string }) => void;
}

const HomeworkPopup: React.FC<HomeworkPopupProps> = ({ lessonId, onClose, onSave }) => {
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  useEffect(() => {
    if (lessonId) {
      const fetchHomework = async () => {
        try {
          const token = localStorage.getItem("token");
          const headers = {
            Authorization: `Bearer ${token}`,
          };
          console.log(`Fetching homework for lessonId: ${lessonId}`); // Debug log
          const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/homework`, { headers });
          const { homework } = response.data;
          console.log(`Fetched homework data:`, homework); // Debug log
          setTitle(homework.title || '');
          setDescription(homework.description || '');
        } catch (error) {
          console.error('Error fetching homework:', error);
        }
      };

      fetchHomework();
    } else {
      setTitle('');
      setDescription('');
    }
  }, [lessonId]);

  const handleSave = () => {
    const homeworkData = {
      title,
      description,
    };

    onSave(homeworkData);
    onClose();
  };

  return (
    <div className={classes.popup}>
      <h2>{lessonId ? 'Изменить домашнее задание' : 'Добавить домашнее задание'}</h2>
      <input
        type="text"
        placeholder="Название"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={classes.input}
      />
      <textarea
        placeholder="Описание"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className={classes.textarea}
      ></textarea>
      <div className={classes.buttons}>
        <Button onClick={handleSave}>Сохранить</Button>
        <Button onClick={onClose}>Отмена</Button>
      </div>
    </div>
  );
};

export default HomeworkPopup;
