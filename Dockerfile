FROM node:18-alpine as build

WORKDIR /app

# node:18-alpine ships npm 9, which has a bug resolving platform-specific
# optional dependencies (e.g. @rollup/rollup-linux-x64-musl) from the lockfile
# (npm/cli#4828) - upgrade npm before installing to avoid it.
RUN npm install -g npm@10

# Install packages
COPY package.json ./
COPY package-lock.json ./
RUN npm install --silent

# Build app
COPY . /app
RUN npm run build


FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY config/nginx/nginx.conf /etc/nginx/nginx.conf
COPY config/docker/env-config.js.template /etc/nginx/env-config.js.template
COPY config/docker/40-env-config.sh /docker-entrypoint.d/40-env-config.sh
RUN chmod +x /docker-entrypoint.d/40-env-config.sh

# Production defaults so the image starts even if the deployment sets nothing.
# Other environments (e.g. dev) must override these on the container.
ENV NODE_ENV=production \
    API_URL=https://api.nawishta.co.uk \
    MAIN_SITE=https://www.nawishta.co.uk \
    LIBRARIES_URL=https://libraries.nawishta.co.uk \
    LIBRARY_EDITOR_URL=https://editor.nawishta.co.uk \
    DICTIONARY_URL=https://dictionary.nawishta.co.uk

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
