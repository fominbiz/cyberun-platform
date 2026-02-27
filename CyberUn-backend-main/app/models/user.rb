class User < ApplicationRecord
  has_secure_password

  validates :email, presence: true, uniqueness: true, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :password, presence: true, length: { minimum: 8 }, if: :password

  enum role: [:admin, :teacher, :student, :parents]

  after_initialize :set_default_role, if: :new_record?

  has_many :groups_as_teacher, class_name: 'Group', foreign_key: 'teacher_id'
  has_many :group_students
  has_many :groups_as_student, through: :group_students, source: :group
  has_many :subscriptions
  has_many :subscribed_groups, through: :subscriptions, source: :group

  belongs_to :parent, class_name: 'User', optional: true, foreign_key: 'parent_id'
  has_many :children, class_name: 'User', foreign_key: 'parent_id', inverse_of: :parent

  scope :students, -> { where(role: :student) }
  scope :parents, -> { where(role: :parents) }

  has_one_attached :avatar

  def set_default_role
    self.role ||= :student
  end

  def avatar_url
    avatar.attached? ? Rails.application.routes.url_helpers.url_for(avatar) : nil
  end
end
