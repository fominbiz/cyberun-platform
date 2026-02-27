module Api
  class CoursesController < ApplicationController
    before_action :set_course, only: %i[show update destroy modules lessons update_sections update_lessons]

    # GET /courses
    def index
      if current_user.role == 'student'
        student_courses
      elsif current_user.role == 'teacher'
        teacher_courses
      else
        @courses = Course.all
        render json: @courses
      end
    end
    

    # GET /courses/student_courses
    def student_courses
      student = current_user
      @courses = Course.joins(groups: :group_students).where(group_students: { user_id: student.id }).distinct
      render json: @courses
    end

    # GET /courses/parent_courses
    def parent_courses
      @parent_courses = Course.where(parent_course_id: nil)
      render json: @parent_courses
    end

    # GET /courses/child_courses
    def child_courses
      @child_courses = Course.where.not(parent_course_id: nil)
      render json: @child_courses
    end

    def teacher_courses
      teacher = current_user
    
      # Курс, которые учитель создал напрямую
      direct_courses = Course.where(teacher_id: teacher.id)
    
      # Курс, которые находятся в группах, созданных учителем
      group_courses = Course.joins(groups: :teacher)
                            .where(groups: { teacher_id: teacher.id })
                            .select("courses.*")
    
      # Объединяем два запроса через union
      @courses = Course.from("(#{direct_courses.to_sql} UNION #{group_courses.to_sql}) AS courses")
    
      render json: @courses
    end
    
    
        
    # GET /courses/:slug
    def show
      @course = Course.friendly.find(params[:slug])
      render json: @course, include: { sections: { include: :lessons } }
    end
    

    # POST /courses
    def create
      if course_params[:parent_course_id]
        parent_course = Course.find(course_params[:parent_course_id])
        @course = parent_course.dup
        @course.assign_attributes(course_params.except(:parent_course_id))
        @course.teacher_id = current_user.id
        @course.parent_course = parent_course
        @course.version = next_version(parent_course)
        if @course.save
          parent_course.sections.each do |section|
            new_section = section.dup
            new_section.course = @course
            new_section.save
            
            section.lessons.each do |lesson|
              new_lesson = lesson.dup
              new_lesson.section = new_section
              new_lesson.save
        
              # Copy tests
              if lesson.test
                new_test = lesson.test.dup
                new_test.lesson = new_lesson
                new_test.save
              end
        
              # Copy homework
              if lesson.homework
                new_homework = lesson.homework.dup
                new_homework.lesson = new_lesson
                new_homework.save
              end
            end
          end
          render json: @course, status: :created
        else
          render json: @course.errors, status: :unprocessable_entity
        end        
      else
        @course = Course.new(course_params)
        @course.teacher_id = current_user.id
        if @course.save
          render json: @course, status: :created
        else
          render json: @course.errors, status: :unprocessable_entity
        end
      end
    end
    
    # PATCH/PUT /courses/:slug
    def update
      if @course.update(course_params)
        render json: @course
      else
        render json: @course.errors, status: :unprocessable_entity
      end
    end

    # DELETE /courses/:slug
    def destroy
      @course.destroy!
    end

    def modules
      if @course.present?
        sections = @course.sections
        render json: sections.map { |section| { title: section.title, slug: section.slug } }
      else
        render json: { error: 'Course not found' }, status: :not_found
      end
    end

    def lessons
      if @course.present?
        lessons = @course.sections.flat_map do |section|
          section.lessons.map do |lesson|
            {
              lesson_title: lesson.title,
              section_title: section.title,
              content: lesson.content
            }
          end
        end
        render json: lessons
      else
        render json: { error: 'Course not found' }, status: :not_found
      end
    end

    def update_sections
      params[:sections].each do |section_data|
        section = @course.sections.find_or_initialize_by(slug: section_data[:slug])
        section.update!(title: section_data[:title])
      end

      render json: @course, include: { sections: { include: :lessons } }
    rescue => e
      render json: { error: e.message }, status: :unprocessable_entity
    end
    
    def update_lessons
      params[:sections].each do |section_data|
        Rails.logger.debug "Processing section: #{section_data.inspect}"
    
        if section_data[:section_slug]
          section = @course.sections.find_by(slug: section_data[:section_slug])
          Rails.logger.debug "Found section: #{section.inspect}"
          
          if section
            section_data[:lessons].each do |lesson_data|
              lesson = section.lessons.find_or_initialize_by(title: lesson_data[:title])
              Rails.logger.debug "Processing lesson: #{lesson_data.inspect}"
              lesson.update!(title: lesson_data[:title])
            end
          else
            Rails.logger.debug "Section not found for slug: #{section_data[:section_slug]}"
          end
        else
          Rails.logger.debug "Section slug not provided for section_data: #{section_data.inspect}"
        end
      end
    
      render json: @course, include: { sections: { include: :lessons } }
    rescue => e
      Rails.logger.error "Error updating lessons: #{e.message}"
      render json: { error: e.message }, status: :unprocessable_entity
    end
    
    
    private

    def set_course
      @course = Course.friendly.find(params[:slug])
      render json: { error: 'Course not found' }, status: :not_found unless @course
    end

    def course_params
      params.require(:course).permit(:title, :description, :start_date, :end_date, :subject, :group, :parent_course_id)
    end

    def next_version(parent_course)
      parent_course.child_courses.maximum(:version).to_i + 1
    end
  end
end
