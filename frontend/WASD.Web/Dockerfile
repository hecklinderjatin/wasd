FROM node:22-alpine AS build
WORKDIR /app

COPY frontend/WASD.Web/package*.json ./
RUN npm ci

COPY frontend/WASD.Web/ ./
RUN npm run build -- --configuration production

FROM nginx:alpine AS runtime
COPY frontend/WASD.Web/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/wasd.web/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
