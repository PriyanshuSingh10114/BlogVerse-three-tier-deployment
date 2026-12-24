FROM node:24.24.0-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts

FROM node:24.24.0-alpine
WORKDIR /app
RUN apk upgrade --no-cache && rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
ENV NODE_ENV=production
COPY --from=deps /app/node_modules node_modules
COPY package.json server.js ./
COPY src src
USER 1000:1000
EXPOSE 5000
HEALTHCHECK CMD ["wget","-q","-O","/dev/null","http://127.0.0.1:5000/ready"]
CMD ["node","server.js"]