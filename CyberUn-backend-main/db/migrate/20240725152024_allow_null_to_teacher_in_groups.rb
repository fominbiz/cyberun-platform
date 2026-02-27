class AllowNullToTeacherInGroups < ActiveRecord::Migration[7.1]
  def change
    change_column_null :groups, :teacher_id, true
  end
end
