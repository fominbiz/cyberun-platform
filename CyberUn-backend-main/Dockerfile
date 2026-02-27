# Use the official Ruby image as a base image
FROM ruby:3.3.0-slim as base

# Define environment variables
ENV RAILS_ENV="production" \
    BUNDLE_DEPLOYMENT="1" \
    BUNDLE_PATH="/usr/local/bundle" \
    BUNDLE_WITHOUT="development test"

# Set working directory
WORKDIR /app

# Install essential packages and dependencies
RUN apt-get update -qq && apt-get install --no-install-recommends -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Install gems in a separate build stage to leverage Docker layer caching
FROM base as build

# Copy Gemfile and Gemfile.lock
COPY Gemfile Gemfile.lock ./

# Install gems
RUN gem install bundler:2.3.14 && bundle install --jobs 4 --retry 3

# Copy the application code
COPY . .

# Precompile assets (optional)
# RUN bundle exec rake assets:precompile

# Final stage for the production image
FROM base

# Copy built gems and application code from the build stage
COPY --from=build /usr/local/bundle /usr/local/bundle
COPY --from=build /app /app

# Set the correct permissions
RUN chown -R nobody:nogroup /app

# Change to non-root user
USER nobody:nogroup

# Expose the port
EXPOSE 3000

# Command to start the Rails server
CMD ["bundle", "exec", "rails", "server", "-b", "0.0.0.0"]
