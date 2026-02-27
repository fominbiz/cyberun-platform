class AddSlugToSections < ActiveRecord::Migration[7.1]
  def change
    add_column :sections, :slug, :string
    add_index :sections, :slug
  end
end
