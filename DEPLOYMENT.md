# Production Deployment Checklist

## Security ✅

- [x] API URL moved to environment variables
- [x] Console logs disabled in production build (via Terser)
- [x] Logger utility created for development-only logging
- [x] Sensitive data (tokens) not exposed in logs
- [x] Environment files added to .gitignore
- [x] No hardcoded secrets or API keys

## Environment Setup

1. Create `.env.production` file (not committed to git):
```
VITE_API_BASE_URL=https://expense-api-prd.azurewebsites.net
```

2. For local development, create `.env.local`:
```
VITE_API_BASE_URL=http://localhost:8000
```

## Build Commands

- Development: `npm run dev`
- Production build: `npm run build`
- Preview production: `npm run preview`

## Docker Deployment

### Build and run:
```bash
docker build -t expense-ui .
docker run -p 8080:8080 expense-ui
```

### Using docker-compose:
```bash
docker-compose up -d
```

### Stop:
```bash
docker-compose down
```

## Azure Web App Deployment

1. Build and push Docker image:
```bash
docker build -t <your-registry>.azurecr.io/expense-ui:latest .
docker push <your-registry>.azurecr.io/expense-ui:latest
```

2. Configure Azure Web App:
   - Set container image
   - Add environment variable: `VITE_API_BASE_URL`
   - Port: 8080

## Production Build Features

- All `console.log`, `console.error`, `console.warn` removed automatically
- Logger utility only logs in development mode
- Minified and optimized bundle
- Environment-specific API URLs
- SPA routing support via serve
- Gzip compression enabled

## Security Notes

- Tokens stored in localStorage (consider httpOnly cookies for enhanced security)
- API interceptor handles token refresh automatically
- All API requests include Authorization header
- Failed auth redirects to signin page
