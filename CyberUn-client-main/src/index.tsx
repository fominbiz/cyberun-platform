import React from 'react';
import ReactDOM from 'react-dom/client';
import reportWebVitals from './reportWebVitals';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { Authentication } from './pages/Authentication';
import { MainStudents } from './pages/MainStudents';
import { Courses } from './pages/Courses';
import { Modules } from './pages/Modules';
import Lesson  from './pages/Lesson';
import { Lessons } from './pages/Lessons';
import { Calendar } from './pages/Calendar';
import { Achievements } from './pages/Achievements';
import { Course } from './pages/Course';
import { CourseDesigner } from './pages/CourseDesigner';
import { CourseCreator } from './pages/CourseCreator';
import { CourseEditor } from './pages/CourseEditor';
import './common/style/App.css';
import './common/style/index.css';
import { AdminTeachers } from './pages/Admin/Teachers';
import { AdminGroups } from './pages/Admin/Groups';
import { AdminCalendar } from './pages/Admin/Calendar';
import { AdminStudents } from './pages/Admin/Students';
import { AdminTeacherProfile } from './pages/Admin/TeacherProfile';
import { AdminStudentProfile } from './pages/Admin/StudentProfile';
import { StudentProfileSettings } from './pages/Admin/StudentProfile/Edit';
import { EditStudentProfile } from './pages/Admin/Students/Edit';
import { EditTeacherProfile } from './pages/Admin/Teachers/Edit';
import { TeacherProfileSettings } from './pages/Admin/TeacherProfile/Edit';
import { AuthProvider } from './services/AuthContext';
import { GroupForm } from './pages/Admin/GroupForm';
import { GroupProfile} from './pages/Admin/Groups/Edit';
import { Comments} from './pages/Lesson/Comments';
import { HomeworkChat } from './pages/Lesson/Comments/HomeworkChat';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

const router = createBrowserRouter([
  {
    path: "/auth",
    element: <Authentication />,
  },
  {
    path: "*",
    element: <Authentication />,
  },
  {
    path: "/main",
    element: <MainStudents />,
  },
  {
    path: "/courses/",
    element: <Courses />,
  },
  {
    path: "/courses/create",
    element: <CourseDesigner />,
  },
  {
    path: "/admin/courses/create",
    element: <CourseCreator />
  },
  {
    path: "/courses/:courseSlug/edit",
    element: <CourseEditor />
  },
  {
    path: "/courses/:courseSlug/",
    element: <Modules />,
  },
  {
    path: "/courses/:slug/:moduleId/lesson/:lessonId",
    element: <Course />,
  },
  {
    path: "/calendar",
    element: <Calendar />,
  },
  {
    path: "/achievements",
    element: <Achievements />,
  },
  {
    path: "/courses/:courseSlug/:sectionSlug/lessons/:lessonId",
    element: <Lesson />,
  },
  {
    path: "/courses/:courseSlug/:sectionSlug/lessons/:lessonId/:homeworkId/comments",
    element: <Comments />,
  },
  {
    path: "/courses/:courseSlug/:sectionSlug/lessons/:lessonId/:homeworkId/comments/:studentId",
    element: <HomeworkChat />
  },  
  {
    path: "/courses/:courseSlug/:sectionSlug/lessons",
    element: <Lessons />,
  },
  {
    path: '/admin',
    children: [
      {
        path: '/admin/teachers',
        element: <AdminTeachers />
      },
      {
        path: '/admin/groups',
        element: <AdminGroups />
      },
      {
        path: '/admin/groups/create',
        element: <GroupForm />
      },
      {
        path: '/admin/calendar',
        element: <AdminCalendar />
      },
      {
        path: '/admin/students',
        element: <AdminStudents />
      },
      {
        path: '/admin/teachers/profile',
        element: <AdminTeacherProfile />
      },
      {
        path: '/admin/teachers/profile/edit',
        element: <TeacherProfileSettings />
      },
      {
        path: '/admin/students/profile',
        element: <AdminStudentProfile />
      },
      {
        path: '/admin/students/profile/edit',
        element: <StudentProfileSettings />
      },
      {
        path: '/admin/students/edit/:id',
        element: <EditStudentProfile />
      },
      {
        path: '/admin/teachers/edit/:id',
        element: <EditTeacherProfile />
      },
      {
        path: '/admin/groups/:id',
        element: <GroupProfile />
      }
    ]
  }
]);

root.render(
  <React.StrictMode>
    <AuthProvider>
      <div className="App">
        <RouterProvider router={router} />
      </div>
    </AuthProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
