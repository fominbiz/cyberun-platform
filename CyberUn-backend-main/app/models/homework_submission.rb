class HomeworkSubmission < ApplicationRecord
  belongs_to :homework
  belongs_to :student, class_name: 'User'
  has_many :chat_messages, dependent: :destroy

  validates :status, inclusion: { in: %w[need_to_submit need_review approved rejected] }

  def submit_for_review
    update(status: 'need_review')
  end

  def approve
    update(status: 'approved')
  end

  def reject(feedback)
    update(status: 'rejected', teacher_feedback: feedback)
  end
end
