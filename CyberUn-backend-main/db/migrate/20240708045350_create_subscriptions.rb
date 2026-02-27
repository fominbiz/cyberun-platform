class CreateSubscriptions < ActiveRecord::Migration[7.1]
  def change
    create_table :subscriptions do |t|
      t.references :group, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.boolean :is_active, default: true
      t.date :start_date
      t.date :expiration_date

      t.timestamps
    end

    # Optional: Add index for quick lookup of active subscriptions
    add_index :subscriptions, :is_active
  end
end
