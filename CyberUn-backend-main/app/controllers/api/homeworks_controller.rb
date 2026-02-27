module Api
  class HomeworksController < ApplicationController
    before_action :set_lesson, only: %i[create update show]
    before_action :authorize_admin_or_teacher, only: %i[create update]

    def show
      homework = @lesson.homework
      if homework
        render json: { homework: homework }
      else
        render json: { message: 'No homework found for this lesson' }, status: :not_found
      end
    end

    def create
      Rails.logger.debug "Homework Params: #{homework_params.inspect}"
      homework = @lesson.homework || @lesson.build_homework
    
      if homework.update(homework_params)
        render json: { homework: homework }, status: :created
      else
        render json: { errors: homework.errors.full_messages }, status: :unprocessable_entity
      end
    end
    

    def update
      homework = @lesson.homework
      if homework.update(homework_params)
        render json: { homework: homework }
      else
        render json: { errors: homework.errors.full_messages }, status: :unprocessable_entity
      end
    end

    def has_homeworks
      lesson_ids = params[:lesson_ids]
      homeworks = Homework.where(lesson_id: lesson_ids).pluck(:lesson_id)
      has_homeworks = lesson_ids.map { |id| { lesson_id: id, has_homework: homeworks.include?(id) } }
      render json: has_homeworks
    end

    private

    def set_lesson
      @lesson = Lesson.find(params[:lesson_id])
    end

    def homework_params
      params.require(:homework).permit(:title, :description)
    end

    def authorize_admin_or_teacher
      unless current_user.admin? || current_user.teacher?
        render json: { error: 'Unauthorized' }, status: :unauthorized
      end
    end
  end
end
