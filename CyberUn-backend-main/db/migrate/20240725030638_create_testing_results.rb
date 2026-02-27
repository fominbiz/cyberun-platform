class CreateTestingResults < ActiveRecord::Migration[7.1]
  def change
    create_table :testing_results do |t|
      t.references :group_student, null: false, foreign_key: true
      t.references :lesson, null: false, foreign_key: true
      t.integer :score, null: false

      t.timestamps
    end
  end
end
