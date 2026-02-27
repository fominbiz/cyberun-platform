module Api
  class StudentDataController < ApplicationController
    before_action :set_student, only: %i[show edit update update_profile upload_avatar first_name]

    def show
      parent = @student.parent
      student_data = {
        student: {
          id: @student.id,
          email: @student.email,
          full_name: @student.full_name,
          phone_number: @student.phone_number,
          avatar_url: @student.avatar.attached? ? url_for(@student.avatar) : nil # Добавляем URL аватара
        },
        parent: parent ? {
          id: parent.id,
          email: parent.email,
          full_name: parent.full_name,
          phone_number: parent.phone_number
        } : nil,
        groups: @student.groups_as_student.pluck(:id)
      }
      render json: student_data
    end
    

    def first_name
      first_name = @student.full_name.split[1] || @student.full_name.split[0]
      render json: { first_name: first_name }
    end

    def edit
      parent = @student.parent

      student_data = {
        student: {
          id: @student.id,
          email: @student.email,
          full_name: @student.full_name,
          phone_number: @student.phone_number
        },
        parent: parent ? {
          id: parent.id,
          email: parent.email,
          full_name: parent.full_name,
          phone_number: parent.phone_number
        } : nil,
        groups: @student.groups_as_student.pluck(:id)
      }

      render json: student_data
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Студент не найден' }, status: :not_found
    end

    def update
      parent_params = params.require(:parent).permit(:email, :full_name, :phone_number)
      student_params = params.require(:student).permit(:email, :full_name, :phone_number)
      group_ids = params.require(:groups)

      parent = User.find_or_initialize_by(email: parent_params[:email])
      parent.assign_attributes(parent_params.merge(role: :parents, password: SecureRandom.hex(8))) if parent.new_record?

      ActiveRecord::Base.transaction do
        parent.save! if parent.changed?
        @student.update!(student_params.merge(parent_id: parent.id))
        @student.groups_as_student = Group.find(group_ids)
      end

      render json: { success: true }
    rescue ActiveRecord::RecordInvalid => e
      render json: { error: e.message }, status: :unprocessable_entity
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Студент не найден' }, status: :not_found
    end

    def update_profile
      parent_params = params.require(:parent).permit(:email, :full_name, :phone_number)
      student_params = params.require(:student).permit(:email, :full_name, :phone_number)

      if parent_params[:email].present?
        parent = User.find_or_initialize_by(email: parent_params[:email])
        parent.assign_attributes(parent_params.merge(role: :parents, password: SecureRandom.hex(8))) if parent.new_record?
      else
        parent = nil
      end

      ActiveRecord::Base.transaction do
        parent.save! if parent&.changed?
        @student.update!(student_params.merge(parent_id: parent&.id))
      end

      render json: { success: true }
    rescue ActiveRecord::RecordInvalid => e
      render json: { error: e.message }, status: :unprocessable_entity
    rescue ActiveRecord::RecordNotFound
      render json: { error: 'Студент не найден' }, status: :not_found
    end
    
    def upload_avatar
      if @student.nil?
        render json: { error: 'Student not found' }, status: :not_found
        return
      end
    
      if params[:avatar].is_a?(ActionDispatch::Http::UploadedFile)
        @student.avatar.attach(params[:avatar])
        avatar_url = url_for(@student.avatar)
        Rails.logger.debug "Uploaded Avatar URL: #{avatar_url}"
        render json: { avatar_url: avatar_url }
      else
        render json: { error: 'Invalid avatar format' }, status: :unprocessable_entity
      end
    end
    
    private

    def set_student
      @student = User.find(params[:id])
    end
  end
end
