# Deployment

The backend is deployed to Render and the Vite frontend to Vercel. The Vercel API
function proxies `/api/*` to Render so browser requests and the HTTP-only refresh
cookie stay on the Vercel origin.

## Render backend

1. Push the repository to a Git provider and create a Render Blueprint from it.
   Render reads the root [`render.yaml`](./render.yaml); it builds from `backend/`.
2. Provide `MONGODB_URI` for a persistent MongoDB deployment (for example, MongoDB
   Atlas). Do not use local MongoDB or an ephemeral Render filesystem for production
   data.
3. Set `FRONTEND_ORIGIN` to the production Vercel URL after the frontend is deployed.
   Render generates `JWT_ACCESS_SECRET` for the service.

## Vercel frontend

1. Import the same repository into Vercel and set **Root Directory** to `frontend`.
   The build settings and SPA fallback are in [`frontend/vercel.json`](./frontend/vercel.json).
2. Set the server-only environment variable `BACKEND_URL` to the Render service origin,
   for example `https://cybersecurity-audit-api.onrender.com` (no `/api` suffix).
   Do not prefix this variable with `VITE_`.
3. Deploy, then update Render's `FRONTEND_ORIGIN` to the Vercel production URL and
   redeploy the backend if needed.
4. Open the Vercel URL and create the initial administrator account on the login page.

Network scanning is disabled on the Render deployment by default. Keep it disabled
unless the deployment is restricted to explicitly authorized scan targets.
