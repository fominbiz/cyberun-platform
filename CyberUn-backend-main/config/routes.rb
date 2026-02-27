Rails.application.routes.draw do
  namespace :api do
    post 'signup', to: 'users#signup'
    post 'login', to: 'users#login'
    get 'auto_login', to: 'users#auto_login'

    resources :users, only: [:show, :update, :destroy] do
      collection do
        get :teachers
        get :students
      end
    end

    resources :courses, param: :slug do
      collection do
        get :parent_courses
        get :child_courses
        get :student_courses
        get :teacher_courses
      end
      member do
        post :duplicate
        get :modules
        get :lessons
        patch :update_sections
        patch :update_lessons
      end
      resources :sections, param: :slug do
        resources :lessons, only: [:index, :show, :update, :destroy], param: :id do
          member do
            get :nearby
          end
        end      
      end
    end

    resources :lessons, only: [:create, :show] do
      member do
        post :upload_files
        patch :update_video_url
      end

      resource :homework, only: [:create, :update, :show]      
      resources :homework_submissions, only: [:index] do
        collection do
          get :by_homework_and_user
        end
        member do
          post :add_chat_message
        end
      end
    end
    
    resources :homework_submissions, only: [:index, :create, :show, :update] do
      collection do
        get :by_homework_and_user
      end
    
      member do
        post :add_chat_message
      end
    end

    resources :homework_submissions, only: [:create, :show, :update]
    
    resources :groups, only: [:index, :show, :create, :update, :destroy] do
      resources :lesson_schedules, only: [:index, :create, :show, :update, :destroy]
      member do
        get :modules
        get :students
        post :add_student
        get :test_results
        get :group_teacher
        put :update_teacher
      end
    end

    resources :subscriptions

    resources :student_data, only: [:show, :edit, :update] do
      member do
        put :update_profile
        put 'upload_avatar', to:'student_data#upload_avatar'
        get :first_name
      end
    end

    resources :teacher_data, only: [:show, :edit, :update] do
      member do
        put :update_profile
        post 'avatar', to: 'teacher_data#upload_avatar'
        delete 'avatar', to: 'teacher_data#delete_avatar'
      end
    end

    get 'group_teachers', to: 'groups#teachers'
    get 'group_teachers_list', to: 'groups#teachers_list'
    post 'tests/has_tests', to: 'tests#has_tests'
    get 'lessons/:lesson_id/tests', to: 'tests#show'
    post 'lessons/:lesson_id/tests', to: 'tests#create'
    post 'lessons/:lesson_id/tests/evaluate', to: 'tests#evaluate'
    post 'homeworks/has_homeworks', to: 'homeworks#has_homeworks'
    get 'lesson_schedules/nearest_for_teachers', to: 'lesson_schedules#nearest_for_teachers'
    get 'lesson_schedules/nearest_for_students', to: 'lesson_schedules#nearest_for_students'
    get 'up' => 'rails/health#show', as: :rails_health_check
    get 'lesson_schedules_teacher', to: 'lesson_schedules#all_for_teachers'
    get 'lesson_schedules_student', to: 'lesson_schedules#all_for_students'
  end
end
