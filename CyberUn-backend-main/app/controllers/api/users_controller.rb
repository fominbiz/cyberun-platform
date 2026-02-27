module Api
  class UsersController < ApplicationController
    before_action :authorized, only: [:auto_login, :teachers, :students]

    # REGISTER
    def signup
      @user = User.new(user_params)
      if @user.save && @user.authenticate(params[:password])
        token = encode_token({ user_id: @user.id })
        UserMailer.registration_confirmation(@user).deliver_later
        render json: { user: @user, token: token }, status: :created
      else
        render json: { error: @user.errors.full_messages }, status: :unprocessable_entity
      end
    end

    # LOGGING IN
    def login
      @user = User.find_by(email: params[:email])

      if @user && @user.authenticate(params[:password])
        token = encode_token({ user_id: @user.id })
        render json: { user: @user, token: token }
      else
        render json: { error: 'Invalid email or password' }, status: :unauthorized
      end
    end

    def auto_login
      render json: @user
    end

    # GET /api/users/teachers
    def teachers
      @teachers = User.where(role: :teacher)
      render json: @teachers
    end

    # GET /api/users/students
    def students
      @students = User.where(role: :student)
      render json: @students
    end

    private

    def user_params
      params.permit(:email, :password, :full_name, :phone_number, :role)
    end
  end
end
