# app/controllers/api/sections_controller.rb
module Api
  class SectionsController < ApplicationController
    before_action :set_course

    # GET /courses/:course_slug/sections
    def index
      @sections = @course.sections
      render json: { course_name: @course.title, sections: @sections }
    end

    # POST /courses/:course_slug/sections
    def create
      sections = section_params.map do |section_param|
        if section_param[:id].present?
          existing_section = @course.sections.find(section_param[:id])
          existing_section.update(section_param)
          existing_section
        else
          @course.sections.build(section_param)
        end
      end

      if sections.all?(&:save)
        render json: sections, status: :created
      else
        render json: { errors: sections.map(&:errors) }, status: :unprocessable_entity
      end
    end

    private

    def set_course
      @course = Course.friendly.find(params[:course_slug])
    end

    def section_params
      params.require(:sections).map { |section| section.permit(:id, :title) }
    end
  end
end
