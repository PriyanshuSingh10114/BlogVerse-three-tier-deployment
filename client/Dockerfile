FROM node:24.24.0-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY index.html *.config.js ./
COPY public public
COPY src src
RUN npm run build

FROM nginx:1.30.1-alpine
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER 101:101
EXPOSE 8080
HEALTHCHECK CMD ["wget","-q","-O","/dev/null","http://127.0.0.1:8080/healthz"]
ENTRYPOINT ["nginx","-g","daemon off;"]