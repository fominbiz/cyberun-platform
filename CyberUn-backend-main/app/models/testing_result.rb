class TestingResult < ApplicationRecord
  belongs_to :group_student
  belongs_to :lesson

  validates :score, presence: true, numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 100 }
end
