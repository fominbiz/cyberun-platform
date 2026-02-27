class Lesson < ApplicationRecord
  belongs_to :section
  has_one :test, dependent: :destroy
  has_one :homework, dependent: :destroy

  has_many_attached :files

  def files_urls
    files.map do |file|
      {
        filename: file.filename.to_s,
        url: Rails.application.routes.url_helpers.url_for(file),
        content_type: file.content_type,
        byte_size: file.byte_size
      }
    end
  end
end
