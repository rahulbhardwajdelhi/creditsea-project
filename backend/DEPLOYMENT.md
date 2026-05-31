# CreditSea Backend Deployment

## Production env

Use values from .env.production.example and set them on your backend host.

Required variables:

- MONGODB_URI
- JWT_SECRET
- FRONTEND_URL
- PORT (optional on managed hosts)

## Recommended host

Use Render or Railway for the backend service.

## Render settings

- Root Directory: backend
- Build Command: npm install && npm run build
- Start Command: npm run start
- Runtime: Node 20+

## Post deploy checks

- GET /api/health returns {"status":"ok"}
- GET /api shows route documentation HTML
- CORS works from your frontend domain
