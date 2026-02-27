module Api
  class ApplicationController < ActionController::API
    before_action :authorized

    def encode_token(payload)
      JWT.encode(payload, Rails.application.credentials[:jwt_secret])
    end

    def auth_header
      request.headers['Authorization']
    end

    def decoded_token
      if auth_header
        token = auth_header.split(' ')[1]
        begin
          decoded = JWT.decode(token, Rails.application.credentials[:jwt_secret], true, algorithm: 'HS256')
          Rails.logger.info "Decoded Token: #{decoded}"
          decoded
        rescue JWT::DecodeError
          Rails.logger.info "Token decoding failed"
          nil
        end
      end
    end

    def current_user
      if decoded_token
        user_id = decoded_token[0]['user_id']
        @user = User.find_by(id: user_id)
      end
    end

    def logged_in?
      !!current_user
    end

    def authorized
      render json: { message: 'Please log in' }, status: :unauthorized unless logged_in?
    end
  end
end
