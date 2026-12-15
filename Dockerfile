
# Stage 1: Build the React/Vite frontend
FROM node:22 AS frontend-build

WORKDIR /app

# Copy frontend dependency files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy frontend source files
COPY . .

# Build frontend using the configured API URL
ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build


# Stage 2: Prepare PHP/Apache backend
FROM php:8.4-apache

RUN a2enmod rewrite

RUN docker-php-ext-install pdo_mysql

RUN apt-get update && apt-get install -y iputils-ping unzip \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Install PHP dependencies
COPY site/composer.json site/composer.lock ./
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader

# Copy PHP application and other backend files
COPY site/ /var/www/html/

# Replace the frontend source with its production build
COPY --from=frontend-build /app/dist/ /var/www/html/

RUN chown -R www-data:www-data /var/www/html \
    && find /var/www/html -type d -exec chmod 755 {} \; \
    && find /var/www/html -type f -exec chmod 644 {} \;

EXPOSE 80
