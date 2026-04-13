# Coolify Deployment Failing: GitHub Connectivity

## Symptom

Coolify deployment fails with:

```
cURL error 28: Connection timed out after 10002 milliseconds for https://api.github.com/zen
```

## Cause

Docker's bridge network state becomes stale over time — cached connection tracking entries, DNS resolution, or TLS session state can cause the Coolify helper container to fail connecting to GitHub, even when the host and other containers have working internet.

## Fix

Restart Docker to flush all network state:

```bash
systemctl restart docker
```

Docker will automatically restart all containers via their restart policies. Then retry the deployment.

## Diagnosis steps (if restart doesn't help)

```bash
# Test from inside the Coolify container
docker exec coolify curl -v --connect-timeout 10 https://api.github.com/zen

# Test from the helper image specifically
docker run --rm ghcr.io/coollabsio/coolify-helper:1.0.12 curl -s https://api.github.com/zen

# Compare with alpine
docker run --rm alpine wget -qO- https://api.github.com/zen
```

If the Coolify container and helper image fail but alpine works, it confirms stale Docker network state.
