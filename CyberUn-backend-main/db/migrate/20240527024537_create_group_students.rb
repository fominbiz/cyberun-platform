class CreateGroupStudents < ActiveRecord::Migration[7.1]
  def change
    create_table :group_students do |t|
      t.references :group, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end

    add_index :group_students, [:group_id, :user_id], unique: true
  end
end
