FROM node:22-alpine AS builder

WORKDIR /app

COPY package*.json ./
COPY packages/ ./packages/
COPY apps/web/package.json ./apps/web/

RUN npm install

COPY apps/web/ ./apps/web/

RUN npm --workspace=@relay/shared-types run build
RUN npm --workspace=@relay/shared-utils run build
RUN npm --workspace=@relay/web run build

FROM nginx:alpine
COPY --from=builder /app/apps/web/dist /usr/share/nginx/html
COPY apps/web/nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
