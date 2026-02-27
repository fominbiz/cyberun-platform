class CreateLessonSchedules < ActiveRecord::Migration[7.1]
  def change
    create_table :lesson_schedules do |t|
      t.references :group, null: false, foreign_key: true
      t.references :lesson, null: false, foreign_key: true
      t.datetime :scheduled_at, null: false

      t.timestamps
    end
  end
end
