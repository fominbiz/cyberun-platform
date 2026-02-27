class GroupStudent < ApplicationRecord
  belongs_to :group
  belongs_to :user

  has_many :testing_results
  
  validates :user_id, uniqueness: { scope: :group_id }
end