class AddTextToLessons < ActiveRecord::Migration[7.1]
  def change
    add_column :lessons, :text, :text
  end
end
