class CreateLessons < ActiveRecord::Migration[7.1]
  def change
    create_table :lessons do |t|
      t.string :title
      t.text :description
      t.references :section, null: false, foreign_key: true

      t.timestamps
    end
  end
end
