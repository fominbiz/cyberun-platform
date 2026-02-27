class Course < ApplicationRecord
  extend FriendlyId
  friendly_id :title, use: :slugged

  belongs_to :teacher, class_name: 'User', optional: true
  belongs_to :parent_course, class_name: 'Course', optional: true
  has_many :sections, dependent: :destroy
  has_many :child_courses, class_name: 'Course', foreign_key: :parent_course_id

  # Adding the association to groups
  has_many :groups

  after_initialize :set_default_version, if: :new_record?

  def normalize_friendly_id(input)
    input.to_s.to_slug.transliterate(:russian).to_s.downcase.gsub(/\s+/, '-')
  end

  def should_generate_new_friendly_id?
    title_changed?
  end

  private

  def set_default_version
    self.version ||= 1
  end
end
