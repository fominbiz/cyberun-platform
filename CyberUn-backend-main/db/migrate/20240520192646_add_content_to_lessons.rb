class AddContentToLessons < ActiveRecord::Migration[7.1]
  def change
    add_column :lessons, :content, :json
  end
end
