class AddTeacherAndParentCourseToCourses < ActiveRecord::Migration[7.1]
  def change
    add_reference :courses, :teacher, foreign_key: { to_table: :users }, index: true
    add_reference :courses, :parent_course, foreign_key: { to_table: :courses }, index: true
    add_column :courses, :version, :integer, default: 1
  end
end
