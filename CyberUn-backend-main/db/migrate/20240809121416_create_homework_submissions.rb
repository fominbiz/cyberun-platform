class CreateHomeworkSubmissions < ActiveRecord::Migration[7.1]
  def change
    create_table :homework_submissions do |t|
      t.references :homework, null: false, foreign_key: true
      t.references :student, null: false, foreign_key: { to_table: :users }
      t.string :status, null: false, default: 'need_to_submit'
      t.text :teacher_feedback
      t.timestamps
    end
  end
end
