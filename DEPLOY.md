# One-Click Free Cloud Deployment Guide (LeadLoop)

This app is pre-configured with `render.yaml`, `backend/Dockerfile`, and `frontend/vercel.json` for 100% free cloud hosting.

## Step 1: Push to GitHub
Create a new empty repository on GitHub (e.g., `leadloop-saas`), then run inside this folder:
```bash
git remote add origin https://github.com/<your-username>/leadloop-saas.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy Backend to Render (Free)
1. Go to https://dashboard.render.com → **New +** → **Blueprint**.
2. Connect your `leadloop-saas` GitHub repository — Render automatically detects `render.yaml` and `backend/Dockerfile`.
3. Set these Environment Variables in Render:
   - `GROQ_API_KEY`: Your Groq API key
   - `GROQ_MODEL`: `openai/gpt-oss-120b`
   - `CORS_ORIGINS`: Your Vercel frontend URL (e.g., `https://leadloop-saas.vercel.app`)
4. Click **Apply**. Copy your live backend URL (e.g., `https://real-estate-lead-bot-api.onrender.com`).

## Step 3: Deploy Frontend to Vercel (Free)
1. Go to https://vercel.com/new and import your `leadloop-saas` GitHub repository.
2. Set **Root Directory** to `frontend` (Vercel automatically reads `frontend/vercel.json`).
3. Add these Environment Variables:
   - `NEXT_PUBLIC_API_URL`: Your live Render backend URL
   - `NEXT_PUBLIC_CHECKOUT_URL`: Your Lemon Squeezy or Paddle hosted checkout link
   - `NEXT_PUBLIC_BILLING_PROVIDER`: `Lemon Squeezy` (or `Paddle`)
4. Click **Deploy** — your AI SaaS is live!
