FactoryBot.define do
  factory :subscription do
    group { nil }
    user { nil }
    is_active { false }
    start_date { "2024-07-08" }
    expiration_date { "2024-07-08" }
  end
end
