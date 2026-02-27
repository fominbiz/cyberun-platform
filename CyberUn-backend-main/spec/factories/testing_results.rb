FactoryBot.define do
  factory :testing_result do
    group_student { nil }
    lesson { nil }
    test { nil }
    score { 1 }
  end
end
