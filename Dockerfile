# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Build args for Vite env
ARG VITE_API_URL=https://api-media-smart-kids.mtr4263.com
ARG VITE_SHELL_URL=https://shell.mtr4263.com
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_SHELL_URL=$VITE_SHELL_URL

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build:shell

# Stage 2: Serve with nginx
FROM nginx:alpine

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
