# reqflow

A small request review app built with Next.js, TypeScript, and Zod.

Live app: [reqflow](https://reqflow-hpzb.onrender.com)

Source: [GitHub repository](https://github.com/nischaldoescode/reqflow)

## Run locally

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Use the demo account menu to switch between creator and reviewer views.

## Assumptions and design decisions

The app uses an in-memory store, so requests reset when the server restarts. The demo account menu sends a mock user id to the API; it demonstrates role checks but is not production authentication. The API validates inputs and owns the workflow rules. The request list opens into a focused detail view on smaller screens.

## Deploy on Render

The repository includes `render.yaml`. In the [Render Dashboard](https://dashboard.render.com/), choose **New → Blueprint**, connect this public repository, select the `main` branch, review the service details, and deploy the Blueprint. Render reads the configuration from `render.yaml` at the repository root. See Render's [Blueprint setup guide](https://render.com/docs/infrastructure-as-code).

The service uses Node 22.14.0, builds with `npm ci && npm run build`, starts with `npm start`, and checks `/api/health`. Pushes to `main` deploy automatically after the repository is connected.

## Submission checks

- I have included setup instructions, assumptions and design decisions in this README.
- I confirm the code builds successfully.
- I confirm I tested the code before deployment.

regards, nischal
