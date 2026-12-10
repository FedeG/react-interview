
# react-interview

This is a simple React application using Vite as the build tool. Candidates are expected to build a Todo List UI by consuming the provided API. The scaffold includes basic setup and configurations to get started quickly.

### Installation

This project provides a development environment using **devContainers**. Open the repository in a devContainer using your preferred IDE (e.g., VS Code). The devContainer will have all dependencies pre-installed.

## Docker

Build and run the production image (static files served by nginx on port 80):

```bash
docker build -t react-interview .
docker run --rm -p 8080:80 react-interview
```

Open <http://localhost:8080>.

Vite bakes `VITE_API_URL` into the bundle at build time, so changing the API URL requires a rebuild:

```bash
docker build --build-arg VITE_API_URL=https://api.example.com -t react-interview .
docker run --rm -p 8080:80 react-interview
```

The default is `http://localhost:3000`. The URL is resolved in the browser, not inside the container, so `localhost` means the machine running the browser, not the container. For a same-origin setup, build with `--build-arg VITE_API_URL=` and add a `/api` proxy to nginx (not included).

## Contact

- Martín Fernández (mfernandez@crunchloop.io)

## About Crunchloop

![crunchloop](https://s3.amazonaws.com/crunchloop.io/logo-blue.png)

We strongly believe in giving back :rocket:. Let's work together [`Get in touch`](https://crunchloop.io/#contact).