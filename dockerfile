# Используем официальный образ Nginx
FROM nginx:alpine

# Копируем файлы приложения в контейнер
COPY . /usr/share/nginx/html

# Открываем порт 80
EXPOSE 80