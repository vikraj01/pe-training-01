# Docker Tasks

Use `examples/docker` as your starting point.

## Task 1: Run Nginx

- Pull `nginx:alpine` and run a container named `web`
- Map port `8080` to `80` using a `ports` block
- Apply and open `http://localhost:8080`

---

## Task 2: Shared Volume Between Two Containers

- Create a `docker_volume` called `logs`
- Run a `busybox` container named `writer` with command `["sh", "-c", "while true; do date >> /logs/app.log; sleep 5; done"]` and mount the volume to `/logs`
- Run a second `busybox` container named `reader` with command `["sh", "-c", "tail -f /logs/app.log"]` and mount the same volume to `/logs`
- Apply, wait a few seconds, then run `docker logs reader` — you should see timestamps written by the other container
