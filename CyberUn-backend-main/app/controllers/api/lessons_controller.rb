# app/controllers/api/lessons_controller.rb

module Api
  class LessonsController < ApplicationController
    before_action :set_section, only: [:index]
    before_action :set_lesson, only: [:show, :update, :destroy, :nearby, :upload_files, :update_video_url]

    # GET /api/courses/:course_slug/sections/:section_slug/lessons
    def index
      @lessons = @section.lessons
      render json: @lessons
    end

    # POST /api/lessons
    def create
      lessons = lesson_params.map do |lesson_params|
        next if lesson_params[:section_slug].blank?

        section = Section.friendly.find_by(slug: lesson_params[:section_slug])
        raise ActiveRecord::RecordNotFound, "Couldn't find Section" unless section

        section.lessons.build(lesson_params.except(:section_slug))
      end.compact

      if lessons.all?(&:save)
        render json: lessons, status: :created
      else
        render json: { errors: lessons.map(&:errors) }, status: :unprocessable_entity
      end
    end

    # GET /api/lessons/:id
    def show
      ActiveStorage::Current.url_options = { host: request.host_with_port }
      render json: @lesson.as_json(
        include: {
          section: { only: [:slug, :title], include: { course: { only: :title } } },
          files: { methods: :url, only: [:filename, :content_type, :byte_size] }
        },
        methods: :video_url,
        only: [:title]
      )
    end
    

    # PATCH/PUT /api/lessons/:id
    def update
      if @lesson.update(content: params[:lesson][:content])
        render json: @lesson
      else
        render json: @lesson.errors, status: :unprocessable_entity
      end
    end

    # POST /api/lessons/:id/upload_files
    def upload_files
      ActiveStorage::Current.url_options = { host: request.host_with_port }
    
      Rails.logger.info "Параметры запроса: #{params.inspect}"  # Логирование параметров запроса
    
      if params[:files].present?
        params[:files].each do |file|
          Rails.logger.info "Обрабатываем файл: #{file.original_filename}"  # Логирование имени файла
          @lesson.files.attach(file)
        end
        render json: { message: 'Файлы успешно загружены.', files_urls: @lesson.files_urls }, status: :ok
      else
        render json: { error: 'Файлы не предоставлены.' }, status: :unprocessable_entity
      end
    rescue Rack::Multipart::EmptyContentError
      render json: { error: 'Загруженные файлы пусты или некорректны.' }, status: :bad_request
    rescue => e
      render json: { error: e.message }, status: :internal_server_error
    end
    
    def update_video_url
      if @lesson.update(video_url_params)
        render json: { success: true, message: 'Video URL was successfully updated.', video_url: @lesson.video_url }, status: :ok
      else
        render json: { success: false, errors: @lesson.errors.full_messages }, status: :unprocessable_entity
      end
    end
  

    # DELETE /api/lessons/:id
    def destroy
      @lesson.destroy
    end

    # GET /api/courses/:course_slug/sections/:section_slug/lessons/:lesson_id/nearby
    def nearby
      lesson = Lesson.find(params[:id])
      course = lesson.section.course

      lessons = course.sections.flat_map(&:lessons).sort_by(&:id)
      Rails.logger.info "Lessons Array: #{lessons.inspect}"

      current_index = lessons.index(lesson)
      previous_lesson = current_index > 0 ? lessons[current_index - 1] : nil
      next_lesson = current_index < lessons.count - 1 ? lessons[current_index + 1] : nil

      render json: {
        current: lesson,
        previous: previous_lesson,
        next: next_lesson
      }, include: { section: { only: :slug } }
    end

    private

    def set_section
      @section = Section.friendly.find_by!(slug: params[:section_slug])
    end

    def set_lesson
      @lesson = Lesson.find(params[:id])
    end

    def lesson_params
      params.require(:lessons).map do |lesson|
        lesson.permit(:title, :section_slug, content: [:time, :version, blocks: [:id, :type, { data: {} }]])
      end
    end

    def video_url_params
      params.require(:lesson).permit(:video_url)
    end

    def attach_files_to_lesson(lesson, files)
      files.each do |file|
        lesson.files.attach(file)
      end
    end
  end
end
