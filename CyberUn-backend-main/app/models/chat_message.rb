class ChatMessage < ApplicationRecord
  belongs_to :homework_submission
  belongs_to :sender, class_name: 'User'

  has_many_attached :attachments

  validates :content, presence: true

  validate :validate_attachments

  def attachments_urls
    attachments.map { |attachment| Rails.application.routes.url_helpers.rails_blob_url(attachment, only_path: true) }
  end

  def sender_is_student?
    sender.student?
  end

  def sender_is_teacher?
    sender.teacher?
  end

  private

  def validate_attachments
    attachments.each do |attachment|
      if attachment.byte_size > 5.megabytes
        errors.add(:attachments, "File size must be less than 5MB")
      end

      unless attachment.content_type.in?(%w[image/png image/jpeg application/pdf application/msword application/vnd.openxmlformats-officedocument.wordprocessingml.document text/plain])
        errors.add(:attachments, "Unsupported file type")
      end
    end
  end
end
