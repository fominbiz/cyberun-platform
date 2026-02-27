import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '../../../../common/components/Button';
import classes from './UploadFilesPopup.module.scss';

interface FileDetail {
  filename: string;
  url: string;
}

interface UploadFilesPopupProps {
  lessonId: number | null;
  onClose: () => void;
}

const UploadFilesPopup: React.FC<UploadFilesPopupProps> = ({ lessonId, onClose }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<FileDetail[]>([]);

  useEffect(() => {
    if (lessonId) {
      fetchUploadedFiles(lessonId);
    }
  }, [lessonId]);

  const fetchUploadedFiles = async (lessonId: number) => {
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
      };

      console.log(`Fetching uploaded files for lessonId: ${lessonId}`);
      const response = await axios.get(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}`, { headers });
      console.log('Server response:', response.data);

      if (Array.isArray(response.data.files)) {
        const filesWithNames = response.data.files.map((file: { url: string }) => {
          // Извлекаем имя файла из URL
          const urlParts = file.url.split('/');
          const filename = urlParts[urlParts.length - 1].split('?')[0]; // Получаем имя файла
          return { filename, url: file.url };
        });

        console.log('Files with names:', filesWithNames);
        setUploadedFiles(filesWithNames);
      } else {
        console.log('No files found, setting empty array.');
        setUploadedFiles([]);  // Если нет данных, устанавливаем пустой массив
      }
    } catch (error) {
      console.error('Error fetching uploaded files:', error);
      setUploadedFiles([]);  // Если возникла ошибка, устанавливаем пустой массив
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files)); // Прямое преобразование в массив
    }
  };
  
  const handleUpload = async () => {
    console.log('Начало загрузки файлов:', files);
    if (!lessonId || files.length === 0) return;
    const formData = new FormData();
    files.forEach((file) => formData.append('files[]', file));
    console.log('Сформированные данные для отправки:', formData);
  
    try {
      const token = localStorage.getItem("token");
      const headers = {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      };
  
      const response = await axios.post(`${process.env.REACT_APP_API_URL}/lessons/${lessonId}/upload_files`, formData, { headers });
      console.log('Ответ сервера после загрузки:', response.data);
      await fetchUploadedFiles(lessonId);  // Обновление списка файлов
      setFiles([]);  // Очистка состояния файлов
    } catch (error) {
      console.error('Ошибка при загрузке файлов:', error);
    }
  };

  return (
    <div className={classes.popup}>
      <h2>Загрузить файлы</h2>
      <input
        type="file"
        multiple
        onChange={handleFileChange}
        className={classes.input}
      />
      <div className={classes.buttons}>
        <Button onClick={handleUpload} disabled={files.length === 0}>Загрузить</Button> {/* Кнопка будет отключена, если нет файлов */}
        <Button onClick={onClose}>Отмена</Button>
      </div>
      <div className={classes.uploadedFiles}>
        <h3>Загруженные файлы:</h3>
        <ul>
          {uploadedFiles.length > 0 ? (
            uploadedFiles.map((file, index) => (
              <li key={index}>
                <a href={file.url} target="_blank" rel="noopener noreferrer">
                  {file.filename}
                </a>
              </li>
            ))
          ) : (
            <li>Файлы не найдены.</li>
          )}
        </ul>
      </div>
    </div>
  );
};

export default UploadFilesPopup;
