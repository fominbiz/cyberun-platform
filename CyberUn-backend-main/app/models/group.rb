class Group < ApplicationRecord
  belongs_to :course, optional: true
  belongs_to :teacher, class_name: 'User'
  has_many :group_students
  has_many :subscriptions
  has_many :subscribed_students, through: :subscriptions, source: :user
  has_many :lesson_schedules, dependent: :destroy
  
  validates :name, presence: true
end
