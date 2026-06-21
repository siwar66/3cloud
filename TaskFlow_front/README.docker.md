# Docker - Frontend

Build image from repository root:

```bash
docker build -t taskflow-front:latest -f front/Dockerfile front
```

Run locally (exposes port 3000):

```bash
docker run --rm -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL="http://host.docker.internal:5000/api" \
  taskflow-front:latest
```

Notes:
- On Docker Desktop for Windows, use `host.docker.internal` so the browser can reach the backend running on the host or another container port-mapped to the host.
- If you run via `docker compose` with `backend` in the same compose, you can set `NEXT_PUBLIC_API_URL` to `http://backend:5000/api` for server-side requests, but browsers still need a resolvable host.
