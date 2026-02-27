module Api
  class TestsController < ApplicationController
    before_action :set_lesson, only: %i[create show evaluate]

    def show
      test = @lesson.test
      if test
        render json: test.as_json(include: { questions: { include: :answers } })
      else
        render json: { error: 'Test not found' }, status: :not_found
      end
    end

    def create
      test = @lesson.test || @lesson.build_test
      if test.update(test_params)
        render json: test.as_json(include: { questions: { include: :answers } }), status: :created
      else
        render json: test.errors, status: :unprocessable_entity
      end
    end

    def evaluate
      course = @lesson.section.course
      group = Group.find_by(course: course)
      group_student = GroupStudent.find_by(user: current_user, group: group)
  
      if group_student
        correct_answers = params[:correct_answers]
        total_questions = params[:total_questions]
        score = (correct_answers.to_f / total_questions) * 100
  
        TestingResult.create!(
          group_student: group_student,
          lesson: @lesson,
          score: score.to_i
        )
  
        render json: { score: score }
      else
        render json: { error: 'Student not found in group' }, status: :not_found
      end
    end


    def has_tests
      lessons = Lesson.where(id: params[:lesson_ids])
      results = lessons.map { |lesson| { lesson_id: lesson.id, has_test: lesson.test.present? } }
      render json: results
    end

    private

    def set_lesson
      @lesson = Lesson.find(params[:lesson_id])
    end

    def test_params
      params.require(:test).permit(questions_attributes: [:id, :content, :_destroy, answers_attributes: [:id, :content, :correct, :_destroy]])
    end
  end
end
