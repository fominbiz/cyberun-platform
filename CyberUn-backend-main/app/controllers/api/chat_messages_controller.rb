class Api::ChatMessagesController < ApplicationController
  before_action :set_homework_submission

  def index
    @chat_messages = @homework_submission.chat_messages.order(created_at: :asc)
    render json: @chat_messages, include: :attachments
  end

  def create
    @chat_message = @homework_submission.chat_messages.build(chat_message_params)
    @chat_message.sender = current_user

    if @chat_message.save
      render json: @chat_message, status: :created, include: :attachments
    else
      render json: @chat_message.errors, status: :unprocessable_entity
    end
  end

  private

  def set_homework_submission
    @homework_submission = HomeworkSubmission.find(params[:homework_submission_id])
  end

  def chat_message_params
    params.require(:chat_message).permit(:content, attachments: [])
  end
end
