module Api
  class Users::SessionsController < Devise::SessionsController
    respond_to :json

    def create
      user = User.find_by(email: params[:user][:email])

      if user && user.valid_password?(params[:user][:password])
        sign_in(user)
        render json: { message: 'Login successful', user: user }, status: :ok
      else
        render json: { error: 'Invalid email or password' }, status: :unauthorized
      end
    end
  end
end