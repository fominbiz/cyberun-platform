module Api
  class TeacherDataController < ApplicationController
    before_action :set_teacher, only: %i[show edit update update_profile upload_avatar delete_avatar]
    before_action :authorize_admin, only: %i[update]

    def show
      active_courses = @teacher.groups_as_teacher.map do |group|
        {
          id: group.id,
          title: group.course.title,
          course_slug: group.course.slug
        }
      end

      teacher_data = {
        id: @teacher.id,
        email: @teacher.email,
        full_name: @teacher.full_name,
        phone_number: @teacher.phone_number,
        role: @teacher.role,
        active_courses: active_courses
      }
      
      teacher_data[:avatar_url] = url_for(@teacher.avatar) if @teacher.avatar.attached?
      Rails.logger.debug "Teacher Data: #{teacher_data.inspect}"
      render json: teacher_data
    end

    def edit
      if current_user.admin?
        groups_with_teacher = Group.joins(:teacher).pluck(:id)
        available_groups = Group.where.not(id: groups_with_teacher).or(Group.where(teacher_id: @teacher.id))

        teacher_data = {
          teacher: {
            id: @teacher.id,
            email: @teacher.email,
            full_name: @teacher.full_name,
            phone_number: @teacher.phone_number,
            role: @teacher.role
          },
          groups: available_groups.map { |group| { id: group.id, name: group.name, assigned: group.teacher_id == @teacher.id } }
        }
      else
        teacher_data = {
          teacher: {
            id: @teacher.id,
            email: @teacher.email,
            full_name: @teacher.full_name,
            phone_number: @teacher.phone_number,
            role: @teacher.role
          }
        }
      end

      render json: teacher_data
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Преподаватель не найден' }, status: :not_found
    end

    def upload_avatar
      if @teacher.update(avatar: params[:avatar])
        avatar_url = url_for(@teacher.avatar)
        Rails.logger.debug "Uploaded Avatar URL: #{avatar_url}"
        render json: { avatar_url: avatar_url }
      else
        Rails.logger.debug "Avatar Upload Errors: #{@teacher.errors.full_messages}"
        render json: { error: @teacher.errors.full_messages }, status: :unprocessable_entity
      end
    end
    
    def delete_avatar
      @teacher.avatar.purge
      Rails.logger.debug "Avatar deleted for user #{@teacher.id}"
      render json: { success: true }
    end

    def update
      teacher_params = params.require(:teacher).permit(:email, :full_name, :phone_number)
      if current_user.admin?
        group_ids = params.require(:groups)

        ActiveRecord::Base.transaction do
          @teacher.update!(teacher_params)
          Group.where(teacher_id: @teacher.id).update_all(teacher_id: nil)
          Group.where(id: group_ids).update_all(teacher_id: @teacher.id)
        end
      else
        @teacher.update!(teacher_params)
      end

      render json: { success: true }
    rescue ActiveRecord::RecordInvalid => e
      render json: { error: e.message }, status: :unprocessable_entity
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Преподаватель не найден' }, status: :not_found
    end

    def update_profile
      teacher_params = params.require(:teacher).permit(:email, :full_name, :phone_number)
      @teacher.update!(teacher_params)
      render json: { success: true }
    rescue ActiveRecord::RecordInvalid => e
      render json: { error: e.message }, status: :unprocessable_entity
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Преподаватель не найден' }, status: :not_found
    end

    private

    def set_teacher
      @teacher = User.find(params[:id])
      Rails.logger.debug "Set teacher: #{@teacher.inspect}"
    end

    def authorize_admin
      unless current_user.admin?
        Rails.logger.debug "Unauthorized access attempt by user #{current_user.id}"
        render json: { error: 'Доступ запрещен' }, status: :forbidden
      end
    end
  end
end
