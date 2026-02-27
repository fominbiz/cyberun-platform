module Api
  class GroupsController < ApplicationController
    before_action :set_group, only: [:show, :update, :destroy, :modules, :students, :add_student, :test_results, :update_teacher]
    skip_before_action :set_group, only: [:teachers, :teachers_list]

    def index
      if current_user.teacher?
        @groups = Group.includes(:course, :teacher).where(teacher_id: current_user.id)
      else
        @groups = Group.includes(:course, :teacher).all
      end
      render json: @groups.as_json(include: { course: { only: :title }, teacher: { only: [:full_name, :id] } })
    end

    def show
      render json: @group
    end

    def create
      @group = Group.new(group_params)
    
      if @group.save
        # Создаем связи с учениками
        student_ids = params[:group][:student_ids] || []
        student_ids.each do |student_id|
          @group.group_students.create!(user_id: student_id)
        end
        render json: @group, status: :created
      else
        render json: @group.errors, status: :unprocessable_entity
      end
    end
    

    def update
      if @group.update(group_params)
        if params[:group][:student_ids]
          @group.group_students.destroy_all
          student_ids = params[:group][:student_ids]
          student_ids.each do |student_id|
            GroupStudent.create!(group: @group, user_id: student_id)
          end
        end
        render json: @group
      else
        render json: @group.errors, status: :unprocessable_entity
      end
    end

    def update_teacher
      if @group.update(teacher_id: params[:teacher_id])
        render json: @group
      else
        render json: @group.errors, status: :unprocessable_entity
      end
    end
    
    def destroy
      @group.destroy
      head :no_content
    end

    def modules
      if @group.present? && @group.course.present?
        Rails.logger.debug("Group: #{@group.inspect}")
        Rails.logger.debug("Course: #{@group.course.inspect}")
        @modules = @group.course.sections.includes(:lessons).map do |section|
          {
            id: section.id,
            title: section.title,
            lessons: section.lessons.select(:id, :title)
          }
        end
        render json: { course_title: @group.course.title, modules: @modules }
      else
        Rails.logger.debug("Group or Course not found")
        render json: { error: 'Group or Course not found' }, status: :not_found
      end
    end

    def test_results
      students = @group.group_students.includes(:testing_results)
      test_results = students.map do |student|
        {
          id: student.user.id,
          full_name: student.user.full_name,
          email: student.user.email,
          test_results: student.testing_results.map do |result|
            {
              lesson_id: result.lesson_id,
              score: result.score
            }
          end
        }
      end
  
      render json: test_results
    end

    def add_student
      student_id = params[:student_id]
      if @group.present? && student_id.present?
        unless @group.group_students.exists?(user_id: student_id)
          @group.group_students.create!(user_id: student_id)
          render json: { success: 'Student added to group' }, status: :ok
        else
          render json: { error: 'Student already in group' }, status: :unprocessable_entity
        end
      else
        render json: { error: 'Group or Student not found' }, status: :not_found
      end
    end

    def students
      if @group.present?
        students = @group.group_students.joins(:user).where(users: { role: 'student' }).select('users.id, users.full_name, users.phone_number, users.email')
        render json: students
      else
        render json: { error: 'Group not found' }, status: :not_found
      end
    end

    def teachers
      student = current_user
      groups = Group.joins(:group_students).where(group_students: { user_id: student.id })
      teachers = groups.includes(:teacher).map(&:teacher).uniq
      render json: teachers.as_json(only: [:id, :full_name])
    end

    def teachers_list
      teachers = User.where(role: 'teacher').select(:id, :full_name)
      render json: teachers
    end

    def group_teacher
      render json: @group.teacher, only: [:id, :full_name]
    end    

    private

    def set_group
      @group = Group.find_by(id: params[:id])
      unless @group
        render json: { error: 'Group not found' }, status: :not_found
      end
    end

    def group_params
      params.require(:group).permit(:course_id, :name, :teacher_id)
    end     
  end
end
