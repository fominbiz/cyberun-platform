module Api
  class SubscriptionsController < ApplicationController
    before_action :set_subscription, only: [:show, :update, :destroy]

    def index
      @subscriptions = Subscription.all
      render json: @subscriptions
    end

    def show
      render json: @subscription
    end

    def create
      @subscription = Subscription.new(subscription_params)

      if @subscription.save
        render json: @subscription, status: :created
      else
        render json: @subscription.errors, status: :unprocessable_entity
      end
    end

    def update
      if @subscription.update(subscription_params)
        render json: @subscription
      else
        render json: @subscription.errors, status: :unprocessable_entity
      end
    end

    def destroy
      @subscription.destroy
      head :no_content
    end

    private

    def set_subscription
      @subscription = Subscription.find(params[:id])
    end

    def subscription_params
      params.require(:subscription).permit(:group_id, :user_id, :start_date, :expiration_date, :is_active)
    end
  end
end
