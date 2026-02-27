export interface Course {
  id: number;
  title: string;
  slug: string;
  description?: string;
}

export interface LessonSchedule {
  lesson_id: number;
  scheduled_at: string;
  group: {
    id: number;
    course: {
      id: number;
      title: string;
      slug: string;
    };
  };
  lesson: {
    id: number;
    title: string;
    section: {
      slug: string;
      course: {
        slug: string;
      };
    };
  };
}
