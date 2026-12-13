
FROM php:8.2-apache

WORKDIR /var/www/html

COPY . /var/www/html/

RUN mkdir -p /var/www/html/uploads /var/www/html/applications \
    && chown -R www-data:www-data /var/www/html

EXPOSE 10000

CMD ["bash", "-c", "sed -i 's/Listen 80/Listen 10000/' /etc/apache2/ports.conf && sed -i 's/:80>/:10000>/' /etc/apache2/sites-available/000-default.conf && apache2-foreground"]
