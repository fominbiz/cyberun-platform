class Subscription < ApplicationRecord
  belongs_to :group
  belongs_to :user

  validates :start_date, presence: true
  validates :expiration_date, presence: true

  before_save :update_is_active

  private

  def update_is_active
    self.is_active = expiration_date >= Date.today
  end
end
