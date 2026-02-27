module Api
  class HomeworkSubmissionsController < ApplicationController
    before_action :set_homework_submission, only: [:index, :show, :update, :add_chat_message]

    def index
      puts "Fetching homework submissions for lesson ID: #{params[:lesson_id]} and homework ID: #{params[:homework_id]}"
      
      @homework_submissions = HomeworkSubmission
        .where(homework_id: params[:homework_id])
        .includes(:student, chat_messages: :sender)  # Включаем связанные данные о студенте и отправителе сообщений
      
      puts "Found #{@homework_submissions.count} submissions"
    
      render json: @homework_submissions.as_json(include: {
        student: { 
          only: [:id, :full_name],
          methods: [:avatar_url] # Добавляем avatar_url в сериализованные данные
        },
        chat_messages: { include: :sender }
      })
    end
    
    
    
    def by_homework_and_user
      # Set the URL options for Active Storage
      ActiveStorage::Current.url_options = { host: request.host_with_port }
    
      if current_user.role == 'student'
        @homework_submission = HomeworkSubmission.find_by(homework_id: params[:homework_id], student: current_user)
      elsif current_user.role == 'teacher'
        @homework_submission = HomeworkSubmission.find_by(homework_id: params[:homework_id], student_id: params[:student_id])
      end
    
      if @homework_submission
        @chat_messages = @homework_submission.chat_messages.includes(:sender, attachments: :blob)
        render json: @homework_submission.as_json(include: {
          chat_messages: {
            include: {
              sender: {
                only: [:id, :full_name],
                methods: [:avatar_url]
              },
              attachments: {
                only: [:id],
                methods: [:filename, :url]
              }
            }
          }
        })
      else
        render json: { error: 'Homework submission not found' }, status: :not_found
      end
    end
    
    
    def create
      @homework_submission = HomeworkSubmission.new(homework_submission_params)
      @homework_submission.student = current_user

      if @homework_submission.save
        render json: @homework_submission.as_json(include: { chat_messages: { include: :sender } }), status: :created
      else
        render json: @homework_submission.errors, status: :unprocessable_entity
      end
    end

    def show
      if @homework_submission.present?
        render json: @homework_submission, include: [:chat_messages]
      else
        render json: { error: 'Homework submission not found' }, status: :not_found
      end
    end

    def update
      if @homework_submission.update(homework_submission_params)
        render json: @homework_submission
      else
        render json: @homework_submission.errors, status: :unprocessable_entity
      end
    end

    def add_chat_message
      if @homework_submission.present?
        @chat_message = @homework_submission.chat_messages.build(chat_message_params)
        @chat_message.sender = current_user
    
        if @chat_message.save
          render json: @chat_message.as_json(include: [:sender, :attachments]), status: :created
        else
          render json: @chat_message.errors, status: :unprocessable_entity
        end
      else
        render json: { error: 'Homework submission not found' }, status: :not_found
      end
    end

    private

    def set_homework_submission
      @homework_submission = HomeworkSubmission.find_by(id: params[:id])
    end

    def homework_submission_params
      params.require(:homework_submission).permit(:homework_id, :status, attachments: [])
    end

    def chat_message_params
      params.require(:chat_message).permit(:content, attachments: [])
    end
  end
end
