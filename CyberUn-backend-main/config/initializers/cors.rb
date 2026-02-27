Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins ENV.fetch("ALLOWED_CORS_ORIGIN") { "http://platform.cyberun.ru" }
    resource '*',
      headers: ["Authorization"],
      expose: ["Authorization"],
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      max_age: 600
  end
end

puts "CORS origins: #{ENV['ALLOWED_CORS_ORIGIN']}" # Добавьте этот вывод для проверки
