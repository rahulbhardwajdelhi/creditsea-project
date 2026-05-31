# CreditSea Frontend Deployment

## Production env

Create .env.production.local from .env.production.example.

Required variable:

- NEXT_PUBLIC_API_URL

## Vercel settings

- Framework Preset: Next.js
- Root Directory: frontend
- Install Command: npm install
- Build Command: npm run build
- Output: default

## Add environment variable in Vercel

- NEXT_PUBLIC_API_URL=https://creditsea-backend.onrender.com/api

## Post deploy checks

- Login and signup work
- Borrower flow reaches apply
- Dashboard role routing works
