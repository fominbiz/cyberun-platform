class LessonSchedule < ApplicationRecord
  belongs_to :group
  belongs_to :lesson

  validates :scheduled_at, presence: true
end
