class CreateHomeworks < ActiveRecord::Migration[7.1]
  def change
    create_table :homeworks do |t|
      t.string :title
      t.text :description
      t.references :lesson, null: false, foreign_key: true

      t.timestamps
    end
  end
end
