import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { LeftBar } from '../../../common/components/LeftBar';
import classes from './style.module.scss';
import { Title } from '../../../common/components/H1';
import { Title as H3 } from '../../../common/components/H3';
import { Button } from '../../../common/components/Button';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../services/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useDropzone, Accept } from 'react-dropzone';
import AvatarEditor from 'react-avatar-editor';

interface Teacher {
  id: number;
  full_name: string;
  phone_number: string;
  email: string;
  role: string;
  active_courses: Course[];
  avatar_url: string;
}

interface Course {
  id: number;
  title: string;
  course_slug: string;
}

const accept: Accept = {
  'image/*': [],
};

export const AdminTeacherProfile = () => {
  const { user } = useAuth();
  const [teacherData, setTeacherData] = useState<Teacher | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [image, setImage] = useState<string | ArrayBuffer | null>(null);
  const [cropEditor, setCropEditor] = useState<AvatarEditor | null>(null);
  const [scale, setScale] = useState<number>(1);
  const navigate = useNavigate();

  const fetchTeacherData = useCallback(async () => {
    try {
      if (!user) {
        console.log('User not found');
        return;
      }
      const userId = user.id;
      const token = localStorage.getItem("token");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const response = await axios.get<Teacher>(
        `${process.env.REACT_APP_API_URL}/teacher_data/${userId}`,
        { headers }
      );

      console.log('Fetched teacher data:', response.data);
      setTeacherData(response.data);
    } catch (error) {
      console.error('Error fetching teacher data:', error);
    }
  }, [user]);

  useEffect(() => {
    fetchTeacherData();
  }, [fetchTeacherData]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 2000000) { // Validate file size (2MB limit)
        alert('File is too large. Please select a file under 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setImage(reader.result);
      };
      reader.readAsDataURL(file);
      setSelectedFile(file);
      console.log('Selected file:', file);
    }
  }, []);

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept,
    multiple: false,
  });

  const handleScaleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const scaleValue = parseFloat(e.target.value);
    setScale(scaleValue);
    console.log('Scale value:', scaleValue);
  };

  const handleUploadAvatar = async () => {
    if (!selectedFile || !user || !cropEditor) return;

    const formData = new FormData();
    const canvas = cropEditor.getImageScaledToCanvas();
    canvas.toBlob(async (blob: Blob | null) => {
      if (blob) {
        formData.append('avatar', blob, selectedFile.name);

        try {
          const response = await axios.post(
            `${process.env.REACT_APP_API_URL}/teacher_data/${user.id}/avatar`,
            formData,
            {
              headers: {
                'Content-Type': 'multipart/form-data',
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            }
          );
          console.log('Avatar upload response:', response.data);
          setTeacherData(prevData => prevData ? { ...prevData, avatar_url: response.data.avatar_url } : null);
          // Reset image and selectedFile to close crop modal
          setImage(null);
          setSelectedFile(null);
        } catch (error) {
          console.error('Error uploading avatar:', error);
        }
      }
    }, 'image/jpeg');
  };

  const handleDeleteAvatar = async () => {
    if (!user) return;

    try {
      await axios.delete(`${process.env.REACT_APP_API_URL}/teacher_data/${user.id}/avatar`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      console.log('Avatar deleted');
      setTeacherData(prevData => prevData ? { ...prevData, avatar_url: '' } : null);
    } catch (error) {
      console.error('Error deleting avatar:', error);
    }
  };

  if (!teacherData) {
    return <div>Loading...</div>;
  }

  const handleEditProfile = () => {
    navigate('/admin/teachers/profile/edit');
  };

  return (
    <div className={classes['container']}>
      <LeftBar />

      <div className={classes['content']}>
        <Title text={'Профиль преподавателя'} styles={{ marginBottom: 9 }} />

        <div className={classes['image-info']}>
          <div
            className={classes['image']}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {teacherData.avatar_url ? (
              <img src={teacherData.avatar_url} alt="Avatar" className={classes['avatar']} />
            ) : (
              <div className={classes['placeholder']}>No Avatar</div>
            )}
            {isHovered && (
              <div className={classes['hover-popup']}>
                <div {...getRootProps()} className={classes['upload-label']}>
                  <input {...getInputProps()} />
                  Загрузить
                </div>
                {teacherData.avatar_url && (
                  <Button onClick={handleDeleteAvatar}>Удалить</Button>
                )}
              </div>
            )}
          </div>
          {image && (
            <div className={classes['crop-container']}>
              <AvatarEditor
                ref={setCropEditor}
                image={image as string}
                width={200}
                height={260}
                border={50}
                scale={scale}
                rotate={0}
              />
              <input
                type="range"
                value={scale}
                min="1"
                max="2"
                step="0.01"
                onChange={handleScaleChange}
                className={classes['scale-slider']}
              />
              <Button onClick={handleUploadAvatar}>Сохранить</Button>
            </div>
          )}
          <div className={classes['info']}>
            <Title text={teacherData.full_name} styles={{ marginBottom: 10 }} />
            <div className={classes['contacts']}>
              <H3 text={'Телефон:'} color='black' />
              <H3 text={teacherData.phone_number} color='black' styles={{ marginBottom: 20 }} />

              <H3 text={'Email:'} color='black' />
              <H3 text={teacherData.email} color='black' />
            </div>
          </div>
        </div>

        <div className={classes['active-courses']}>
          <Title text={'Активные курсы:'} />
          {teacherData.active_courses.map((course) => (
            <H3 styles={{ marginBottom: 10 }} key={course.id}>
              <Link className={classes['course-link']} to={`/courses/${course.course_slug}`}>
                {course.title}
              </Link>
            </H3>
          ))}
        </div>

        <div className={classes['buttons']}>
          <Button onClick={handleEditProfile}>Редактировать профиль</Button>
        </div>
      </div>
    </div>
  );
};
