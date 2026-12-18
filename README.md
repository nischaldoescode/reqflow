# reqflow

A small request review app built with Next.js, TypeScript, and Zod.

## Run locally

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Use the account menu to switch between creator and reviewer demo accounts.

## Assumptions

The demo uses an in-memory store, so requests reset when the server restarts. The account menu sends a mock user id to the API; it demonstrates backend role checks but is not production authentication. Render is configured as a single Node web service.

## Deploy to Render

Push the project to a public GitHub repository, install the [Render CLI](https://render.com/docs/cli), then run `render login` and choose your workspace. Create the service with:

```sh
render services create --name reqflow --type web_service --repo https://github.com/<owner>/reqflow --branch main --runtime node --region singapore --plan free --build-command "npm ci && npm run build" --start-command "npm start" --health-check-path /api/health --env-var NODE_VERSION=22.14.0 --output json --confirm
```

The service uses the settings in `render.yaml`. Once connected, pushes to `main` deploy automatically. See Render's [CLI guide](https://render.com/docs/cli) if you need to install or sign in.

regards, nischal
