module Api
  class LessonSchedulesController < ApplicationController
    before_action :set_group, only: [:index, :create, :show, :update, :destroy]
    before_action :set_lesson_schedule, only: [:show, :update, :destroy]

    # GET /groups/:group_id/lesson_schedules
    def index
      @lesson_schedules = @group.lesson_schedules.includes(:lesson)
      Rails.logger.debug("Lesson schedules for group #{@group.id}: #{@lesson_schedules.inspect}")
      render json: @lesson_schedules, include: :lesson
    end

    # POST /groups/:group_id/lesson_schedules
    def create
      schedules = schedule_params.to_h.map do |lesson_id, scheduled_at|
        lesson_schedule = @group.lesson_schedules.find_or_initialize_by(lesson_id: lesson_id)
        lesson_schedule.scheduled_at = scheduled_at
        lesson_schedule
      end

      if schedules.all?(&:save)
        Rails.logger.debug("Created or updated lesson schedules: #{schedules.inspect}")
        render json: schedules, status: :created
      else
        Rails.logger.debug("Errors creating or updating lesson schedules: #{schedules.map(&:errors).inspect}")
        render json: { errors: schedules.map(&:errors) }, status: :unprocessable_entity
      end
    end

    # GET /groups/:group_id/lesson_schedules/:id
    def show
      Rails.logger.debug("Showing lesson schedule: #{@lesson_schedule.inspect}")
      render json: @lesson_schedule
    end

    # PATCH/PUT /groups/:group_id/lesson_schedules/:id
    def update
      if @lesson_schedule.update(lesson_schedule_params)
        Rails.logger.debug("Updated lesson schedule: #{@lesson_schedule.inspect}")
        render json: @lesson_schedule
      else
        Rails.logger.debug("Errors updating lesson schedule: #{@lesson_schedule.errors.inspect}")
        render json: @lesson_schedule.errors, status: :unprocessable_entity
      end
    end

    # GET /api/lesson_schedules/nearest_for_students
    def nearest_for_students
      student = current_user
      @lesson_schedules = LessonSchedule.joins(group: :group_students)
                                        .where(group_students: { user_id: student.id })
                                        .where('scheduled_at > ?', Time.now)
                                        .where('scheduled_at <= ?', 1.week.from_now)
                                        .order(:scheduled_at)
                                        .limit(5)
      render json: @lesson_schedules, include: { lesson: { include: { section: { only: :slug, include: { course: { only: :slug } } } } } }
    end
    
    # GET /api/lesson_schedules/nearest_for_teachers
    def nearest_for_teachers
      teacher = current_user
      @lesson_schedules = LessonSchedule.joins(group: :teacher)
                                        .where(groups: { teacher_id: teacher.id })
                                        .where('scheduled_at > ?', Time.now)
                                        .where('scheduled_at <= ?', 1.week.from_now)
                                        .order(:scheduled_at)
                                        .limit(5)
      render json: @lesson_schedules, include: { lesson: { include: { section: { only: :slug, include: { course: { only: :slug } } } } } }
    end
    
    # DELETE /groups/:group_id/lesson_schedules/:id
    def destroy
      @lesson_schedule.destroy
    end

    # GET /api/lesson_schedules
    def all_for_students
      student = current_user
      @lesson_schedules = LessonSchedule.joins(group: :group_students)
                                        .where(group_students: { user_id: student.id })
                                        .includes(lesson: { section: :course }, group: :course)
      render json: @lesson_schedules, include: { lesson: { include: { section: { include: :course } } }, group: { include: :course } }
    end

    # GET /api/lesson_schedules/all_for_teachers
    def all_for_teachers
      teacher = current_user
      @lesson_schedules = LessonSchedule.joins(group: :teacher)
                                        .where(groups: { teacher_id: teacher.id })
                                        .includes(lesson: { section: :course }, group: :course)
      render json: @lesson_schedules, include: { lesson: { include: { section: { include: :course } } }, group: { include: :course } }
    end

    private

    def set_group
      @group = Group.find(params[:group_id])
    end

    def set_lesson_schedule
      @lesson_schedule = @group.lesson_schedules.find(params[:id])
    end

    def lesson_schedule_params
      params.require(:lesson_schedule).permit(:lesson_id, :scheduled_at)
    end

    def schedule_params
      params.require(:schedule).permit!
    end
  end
end
