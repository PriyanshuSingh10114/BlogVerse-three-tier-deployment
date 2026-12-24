#!/usr/bin/env bash
set -euo pipefail
network="blogverse-ci-$$"
db="db-$$"
api="api-$$"
web="web-$$"
cleanup() {
  docker rm -f "$web" "$api" "$db" >/dev/null 2>&1 || true
  docker network rm "$network" >/dev/null || true
}
docker network create "$network" >/dev/null
trap cleanup EXIT
export MONGO_INITDB_ROOT_USERNAME=bootstrap
export MONGO_INITDB_ROOT_PASSWORD="$(openssl rand -hex 32)"
export APP_DB_PASSWORD="$(openssl rand -hex 32)"
export JWT_SECRET="$(openssl rand -hex 48)"
export JWT_REFRESH_SECRET="$(openssl rand -hex 48)"
export MONGODB_URI="mongodb://blogverse:$APP_DB_PASSWORD@$db:27017/blogverse?authSource=blogverse"
mkdir -p "$RUNNER_TEMP/init"
cp k8s-manifestfile/database/10-app.js "$RUNNER_TEMP/init/app.js"
umask 077
printf %s "$APP_DB_PASSWORD" > "$RUNNER_TEMP/credential"
docker run -d --name "$db" -v "$RUNNER_TEMP/credential:/run/secrets/app/credential:ro" --network "$network" -e MONGO_INITDB_ROOT_USERNAME -e MONGO_INITDB_ROOT_PASSWORD -v "$RUNNER_TEMP/init:/docker-entrypoint-initdb.d:ro" mongo:7.0.28
for i in {1..60}; do
  if docker exec "$db" mongosh --quiet --eval 'db.getSiblingDB("blogverse").auth("blogverse",process.env.APP_DB_PASSWORD)' >/dev/null 2>&1; then break; fi
  sleep 2
done
for app in client server; do
  flags=(--read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges --network "$network")
  if [[ "$app" == server ]]; then
    name="$api"
    flags+=(-e CLIENT_URL=https://example.org -e MONGODB_URI -e JWT_SECRET -e JWT_REFRESH_SECRET)
  else
    name="$web"
  fi
  docker run -d --name "$name" "${flags[@]}" "blogverse-$app:$GITHUB_SHA"
  for i in {1..60}; do
    status=$(docker inspect -f '{{.State.Health.Status}}' "$name")
    [[ "$status" != healthy ]] || break
    sleep 2
  done
  [[ "$status" == healthy ]]
done
docker stop --time 35 "$api"
test "$(docker inspect -f '{{.State.ExitCode}}' "$api")" = 0