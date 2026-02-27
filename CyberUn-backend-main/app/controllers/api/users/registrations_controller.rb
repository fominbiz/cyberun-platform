# frozen_string_literal: true
module Api
  class Users::RegistrationsController < Devise::RegistrationsController
    respond_to :json

    private

    def sign_up_params
      params.require(:user).permit(:email, :password, :password_confirmation, :role, :first_name, :phone_number)
    end

    def respond_with(resource, _opts = {})
      if resource.persisted?
        render json: resource
      else
        render json: { errors: resource.errors.full_messages }, status: :unprocessable_entity
      end
    end
  end
end
