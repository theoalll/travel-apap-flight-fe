FROM node:20 AS build-stage

WORKDIR /app

COPY package*.json ./

ARG VITE_API_URL

RUN npm ci

COPY . .

RUN VITE_API_URL=$VITE_API_URL npm run build

FROM nginx:alpine AS production-stage

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build-stage /app/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

HEALTHCHECK CMD wget -qO- http://localhost:80 || exit 1

CMD ["nginx", "-g", "daemon off;"]