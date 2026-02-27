# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[7.1].define(version: 2024_08_15_100931) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "plpgsql"

  create_table "active_storage_attachments", force: :cascade do |t|
    t.string "name", null: false
    t.string "record_type", null: false
    t.bigint "record_id", null: false
    t.bigint "blob_id", null: false
    t.datetime "created_at", null: false
    t.index ["blob_id"], name: "index_active_storage_attachments_on_blob_id"
    t.index ["record_type", "record_id", "name", "blob_id"], name: "index_active_storage_attachments_uniqueness", unique: true
  end

  create_table "active_storage_blobs", force: :cascade do |t|
    t.string "key", null: false
    t.string "filename", null: false
    t.string "content_type"
    t.text "metadata"
    t.string "service_name", null: false
    t.bigint "byte_size", null: false
    t.string "checksum"
    t.datetime "created_at", null: false
    t.index ["key"], name: "index_active_storage_blobs_on_key", unique: true
  end

  create_table "active_storage_variant_records", force: :cascade do |t|
    t.bigint "blob_id", null: false
    t.string "variation_digest", null: false
    t.index ["blob_id", "variation_digest"], name: "index_active_storage_variant_records_uniqueness", unique: true
  end

  create_table "answers", force: :cascade do |t|
    t.bigint "question_id", null: false
    t.string "content", null: false
    t.boolean "correct", default: false, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["question_id"], name: "index_answers_on_question_id"
  end

  create_table "chat_messages", force: :cascade do |t|
    t.bigint "homework_submission_id", null: false
    t.bigint "sender_id", null: false
    t.text "content"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["homework_submission_id"], name: "index_chat_messages_on_homework_submission_id"
    t.index ["sender_id"], name: "index_chat_messages_on_sender_id"
  end

  create_table "courses", force: :cascade do |t|
    t.string "title"
    t.text "description"
    t.date "start_date"
    t.date "end_date"
    t.string "subject"
    t.string "group"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "slug"
    t.bigint "teacher_id"
    t.bigint "parent_course_id"
    t.integer "version", default: 1
    t.index ["parent_course_id"], name: "index_courses_on_parent_course_id"
    t.index ["slug"], name: "index_courses_on_slug", unique: true
    t.index ["teacher_id"], name: "index_courses_on_teacher_id"
  end

  create_table "group_students", force: :cascade do |t|
    t.bigint "group_id", null: false
    t.bigint "user_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["group_id", "user_id"], name: "index_group_students_on_group_id_and_user_id", unique: true
    t.index ["group_id"], name: "index_group_students_on_group_id"
    t.index ["user_id"], name: "index_group_students_on_user_id"
  end

  create_table "groups", force: :cascade do |t|
    t.bigint "course_id", null: false
    t.bigint "teacher_id"
    t.string "name", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["course_id"], name: "index_groups_on_course_id"
    t.index ["teacher_id"], name: "index_groups_on_teacher_id"
  end

  create_table "homework_submissions", force: :cascade do |t|
    t.bigint "homework_id", null: false
    t.bigint "student_id", null: false
    t.string "status", default: "need_to_submit", null: false
    t.text "teacher_feedback"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["homework_id"], name: "index_homework_submissions_on_homework_id"
    t.index ["student_id"], name: "index_homework_submissions_on_student_id"
  end

  create_table "homeworks", force: :cascade do |t|
    t.string "title"
    t.text "description"
    t.bigint "lesson_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["lesson_id"], name: "index_homeworks_on_lesson_id"
  end

  create_table "jwt_blacklists", force: :cascade do |t|
    t.string "jti", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["jti"], name: "index_jwt_blacklists_on_jti"
  end

  create_table "jwt_denylist", force: :cascade do |t|
    t.string "jti", null: false
    t.datetime "exp", null: false
    t.index ["jti"], name: "index_jwt_denylist_on_jti"
  end

  create_table "lesson_schedules", force: :cascade do |t|
    t.bigint "group_id", null: false
    t.bigint "lesson_id", null: false
    t.datetime "scheduled_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["group_id"], name: "index_lesson_schedules_on_group_id"
    t.index ["lesson_id"], name: "index_lesson_schedules_on_lesson_id"
  end

  create_table "lessons", force: :cascade do |t|
    t.string "title"
    t.text "description"
    t.bigint "section_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.text "text"
    t.json "content"
    t.string "video_url"
    t.index ["section_id"], name: "index_lessons_on_section_id"
  end

  create_table "questions", force: :cascade do |t|
    t.bigint "test_id", null: false
    t.string "content", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["test_id"], name: "index_questions_on_test_id"
  end

  create_table "sections", force: :cascade do |t|
    t.string "title"
    t.text "description"
    t.bigint "course_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "slug"
    t.index ["course_id"], name: "index_sections_on_course_id"
    t.index ["slug"], name: "index_sections_on_slug"
  end

  create_table "subscriptions", force: :cascade do |t|
    t.bigint "group_id", null: false
    t.bigint "user_id", null: false
    t.boolean "is_active", default: true
    t.date "start_date"
    t.date "expiration_date"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["group_id"], name: "index_subscriptions_on_group_id"
    t.index ["is_active"], name: "index_subscriptions_on_is_active"
    t.index ["user_id"], name: "index_subscriptions_on_user_id"
  end

  create_table "testing_results", force: :cascade do |t|
    t.bigint "group_student_id", null: false
    t.bigint "lesson_id", null: false
    t.integer "score", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["group_student_id"], name: "index_testing_results_on_group_student_id"
    t.index ["lesson_id"], name: "index_testing_results_on_lesson_id"
  end

  create_table "tests", force: :cascade do |t|
    t.bigint "lesson_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["lesson_id"], name: "index_tests_on_lesson_id"
  end

  create_table "users", force: :cascade do |t|
    t.string "email", default: "", null: false
    t.string "password_digest", default: "", null: false
    t.string "full_name"
    t.string "phone_number"
    t.string "reset_password_token"
    t.datetime "reset_password_sent_at"
    t.datetime "remember_created_at"
    t.integer "role", default: 0
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.integer "parent_id"
    t.index ["email"], name: "index_users_on_email", unique: true
    t.index ["reset_password_token"], name: "index_users_on_reset_password_token", unique: true
  end

  add_foreign_key "active_storage_attachments", "active_storage_blobs", column: "blob_id"
  add_foreign_key "active_storage_variant_records", "active_storage_blobs", column: "blob_id"
  add_foreign_key "answers", "questions"
  add_foreign_key "chat_messages", "homework_submissions"
  add_foreign_key "chat_messages", "users", column: "sender_id"
  add_foreign_key "courses", "courses", column: "parent_course_id"
  add_foreign_key "courses", "users", column: "teacher_id"
  add_foreign_key "group_students", "groups"
  add_foreign_key "group_students", "users"
  add_foreign_key "groups", "courses"
  add_foreign_key "groups", "users", column: "teacher_id"
  add_foreign_key "homework_submissions", "homeworks"
  add_foreign_key "homework_submissions", "users", column: "student_id"
  add_foreign_key "homeworks", "lessons"
  add_foreign_key "lesson_schedules", "groups"
  add_foreign_key "lesson_schedules", "lessons"
  add_foreign_key "lessons", "sections"
  add_foreign_key "questions", "tests"
  add_foreign_key "sections", "courses"
  add_foreign_key "subscriptions", "groups"
  add_foreign_key "subscriptions", "users"
  add_foreign_key "testing_results", "group_students"
  add_foreign_key "testing_results", "lessons"
  add_foreign_key "tests", "lessons"
end
