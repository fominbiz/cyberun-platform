require_relative 'boot'

require 'rails/all'

# Require the gems listed in Gemfile, including any gems
# you've limited to :test, :development, or :production.
Bundler.require(*Rails.groups)

module CyberunApi
  class Application < Rails::Application
    Dotenv::Railtie.load
    config.load_defaults 7.1
    config.autoload_lib(ignore: %w(assets tasks))

    # Use ActiveRecord Store for sessions
    config.session_store :active_record_store, key: '_cyberun_session'
    Rails.application.routes.default_url_options[:host] = 'platform.cyberun.ru'

    config.middleware.use ActionDispatch::Cookies
    config.middleware.use ActionDispatch::Session::ActiveRecordStore, config.session_options

    config.api_only = true
    config.hosts << "platform.cyberun.ru"
  end
end
