FROM nginx:alpine

# Bersihkan default html
RUN rm -rf /usr/share/nginx/html/*

# Copy folder dist dari Artifact GitLab CI (bukan dari build-stage docker)
COPY dist /usr/share/nginx/html

# Copy config nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK CMD wget -qO- http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]