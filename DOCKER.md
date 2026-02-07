# Docker Setup for World Map Explorer v2

This document explains how to run World Map Explorer v2 using Docker.

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) installed on your system
- [Docker Compose](https://docs.docker.com/compose/install/) (included with Docker Desktop)

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and start the container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop the container
docker-compose down
```

The application will be available at `http://localhost:3000`

### Using Docker directly

```bash
# Build the image
docker build -t world-map-explorer .

# Run the container
docker run -d -p 3000:3000 --name wme world-map-explorer

# Stop the container
docker stop wme && docker rm wme
```

## Development Mode

For development with live code updates:

```bash
docker-compose --profile dev up world-map-explorer-dev
```

This mounts your local directory into the container, so changes to your code are reflected immediately (you may need to refresh the browser).

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `NODE_ENV` | `production` | Set to `development` for dev mode |
| `PORT` | `3000` | Port the server listens on |

### Custom Port

To run on a different port, modify the `docker-compose.yml`:

```yaml
ports:
  - "8080:3000"  # Access via localhost:8080
```

## Health Check

The container includes a health check that verifies the server is responding. You can check the status with:

```bash
docker inspect --format='{{.State.Health.Status}}' world-map-explorer
```

## Troubleshooting

### Container won't start

Check the logs:
```bash
docker-compose logs world-map-explorer
```

### Port already in use

Change the host port in `docker-compose.yml` or stop the conflicting service.

### Permission denied errors

The container runs as a non-root user. Ensure your files have appropriate permissions.
