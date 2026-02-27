import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../../../../common/components/Button';
import ReactPlayer from 'react-player';
import classes from './VideoPopup.module.scss';

interface VideoPopupProps {
  lessonId: number | null;
  onClose: () => void;
  initialVideoUrl: string | null;
}

const VideoPopup: React.FC<VideoPopupProps> = ({ lessonId, onClose, initialVideoUrl }) => {
  const [videoUrl, setVideoUrl] = useState<string>(initialVideoUrl || '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (lessonId && !initialVideoUrl) {
      fetchVideoUrl(lessonId);
    }
  }, [lessonId, initialVideoUrl]);

  const fetchVideoUrl = async (lessonId: number) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}`, { headers });
      if (response.data.video_url) {
        setVideoUrl(response.data.video_url);
      }
    } catch (error) {
      console.error('Error fetching video URL:', error);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      await axios.patch(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/update_video_url`, {
        lesson: { video_url: videoUrl }
      }, { headers });

      onClose(); // Закрываем модалку после сохранения
    } catch (error) {
      console.error('Error saving video URL:', error);
      setError('Failed to save the video URL');
    }
  };

  return (
    <div className={classes.popup}>
      <h2>Добавить/изменить ссылку на видео</h2>
      <input
        type="text"
        placeholder="Вставьте ссылку на видео Vimeo или Youtube"
        value={videoUrl}
        onChange={(e) => setVideoUrl(e.target.value)}
        className={classes.input}
      />
      {videoUrl && <ReactPlayer url={videoUrl} controls width="100%" />}
      {error && <p className={classes.error}>{error}</p>}
      <div className={classes.buttons}>
        <Button onClick={handleSave}>Сохранить</Button>
        <Button onClick={onClose}>Отмена</Button>
      </div>
    </div>
  );
};

export default VideoPopup;
