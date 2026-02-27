# seeds.rb

# Создаем курс "Математика 5 класс"
math_course = Course.create!(
  title: "Математика 5 класс",
  description: "Курс по математике для учеников 5 класса",
  start_date: Date.today,
  end_date: Date.today + 1.year,
  subject: "Математика",
  group: "5 класс"
)

# Создаем первые пять секций для курса "Математика 5 класс"
sections = []
5.times do |i|
  section = Section.create!(
    title: "Секция #{i+1}",
    description: "Описание секции #{i+1}",
    course: math_course
  )
  sections << section
end

# Создаем уроки для каждой секции
sections.each_with_index do |section, index|
  5.times do |i|
    lesson = Lesson.create!(
      title: "Урок #{i+1} Секция #{index+1}",
      description: "Описание урока #{i+1} для секции #{index+1}",
      section: section
    )

    # Создаем расписание для уроков
    LessonSchedule.create!(
      lesson: lesson,
      scheduled_at: Date.today + i.days # Планируем каждый урок на следующий день
    )
  end
end
