FROM node:24-alpine AS build
WORKDIR /app

COPY package*.json ./
# The repository ignores package-lock.json, but local builds can use it.
RUN --mount=type=cache,target=/root/.npm \
    if [ -f package-lock.json ]; then npm ci; else npm install; fi

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
ENV ACCOUNT_UPSTREAM=http://host.docker.internal:8081 \
    CHECKOUT_UPSTREAM=http://host.docker.internal:8082
COPY nginx.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist/ /usr/share/nginx/html/

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
    CMD wget -q --spider http://127.0.0.1:8080/ || exit 1
