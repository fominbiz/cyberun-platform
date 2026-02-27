class Section < ApplicationRecord
  extend FriendlyId
  friendly_id :title, use: :slugged

  belongs_to :course
  has_many :lessons

  def normalize_friendly_id(input)
    input.to_s.to_slug.transliterate(:russian).to_s.downcase.gsub(/\s+/, '-')
  end

  def should_generate_new_friendly_id?
    title_changed?
  end
end
