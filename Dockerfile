FROM node:22-bookworm-slim AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY model_viewer ./model_viewer
RUN npm run build

FROM nginx:stable-alpine

COPY --from=build /app/model_viewer/dist/ /usr/share/nginx/html/

EXPOSE 80
