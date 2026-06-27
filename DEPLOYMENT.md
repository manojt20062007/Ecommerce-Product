# Deployment Guide

## Frontend Deployment (Vercel)

### Prerequisites
- Node.js 18+ installed locally
- Vercel account (https://vercel.com)
- GitHub account with repository

### Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to https://vercel.com/import
   - Select "Import Git Repository"
   - Choose your GitHub repository
   - Select the `client` folder as the root directory

3. **Set Environment Variables**
   - In Vercel Project Settings → Environment Variables, add:
     - `VITE_API_URL`: Your production backend URL (e.g., https://ecommerce-api.onrender.com/api)

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy your frontend
   - Your app will be live at a Vercel URL

---

## Backend Deployment (Render)

### Prerequisites
- Node.js 18+ installed locally
- Render account (https://render.com)
- GitHub account with repository
- MongoDB Atlas account (https://mongodb.com/cloud/atlas)

### Steps

1. **Set Up MongoDB Atlas**
   - Create a free MongoDB Atlas account
   - Create a new cluster (Free tier available)
   - Create a database user with username/password
   - Get connection string: `mongodb+srv://<username>:<password>@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority`

2. **Push to GitHub**
   - Commit and push your code to GitHub

3. **Deploy on Render**
   - Go to https://render.com
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the `server` directory as the root
   - Name: `ecommerce-api`
   - Environment: `Node`
   - Build Command: `npm install`
   - Start Command: `node index.js`
   - Instance Type: Free (Starter)

4. **Set Environment Variables on Render**
   - In your Render service settings, add:
     ```
     NODE_ENV=production
     PORT=10000
     MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/ecommerce?retryWrites=true&w=majority
     JWT_SECRET=your-super-secret-jwt-key-change-this
     JWT_EXPIRES_IN=7d
     CLOUDINARY_CLOUD_NAME=your-cloudinary-name
     CLOUDINARY_API_KEY=your-cloudinary-api-key
     CLOUDINARY_API_SECRET=your-cloudinary-secret
     RAZORPAY_KEY_ID=your-razorpay-key-id
     RAZORPAY_KEY_SECRET=your-razorpay-secret
     SMTP_HOST=smtp.gmail.com
     SMTP_PORT=587
     SMTP_USER=your-email@gmail.com
     SMTP_PASS=your-app-password
     FROM_EMAIL=noreply@fashionmart.com
     CLIENT_URL=https://your-vercel-domain.vercel.app
     ```

5. **Deploy**
   - Render will automatically detect your repository and deploy
   - Your API will be live at `https://ecommerce-api.onrender.com`

---

## Third-Party Services Setup

### Cloudinary (Image Uploads)
1. Sign up at https://cloudinary.com
2. Get credentials from Dashboard:
   - Cloud Name
   - API Key
   - API Secret
3. Add to environment variables (Render)

### Razorpay (Payments)
1. Sign up at https://razorpay.com
2. Get credentials from Dashboard:
   - Key ID
   - Key Secret
3. Add to environment variables (Render)
4. Update frontend CheckoutPage with your Key ID

### Gmail/SMTP (Email Notifications)
1. Enable 2-Step Verification on Gmail
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Add credentials to environment variables:
   - SMTP_USER: your-email@gmail.com
   - SMTP_PASS: app-password

---

## Post-Deployment Checklist

- [ ] Test user registration and login
- [ ] Test product browsing and search
- [ ] Test add to cart and checkout (COD method)
- [ ] Test Razorpay payment flow
- [ ] Test admin dashboard
- [ ] Verify database connection
- [ ] Check error logs on Render
- [ ] Monitor Vercel build logs
- [ ] Update DNS if using custom domain
- [ ] Set up email notifications

---

## Monitoring

### Render Logs
- View live logs: Render Dashboard → Service → Logs

### Vercel Logs
- View build logs: Vercel Dashboard → Project → Deployments

### Database Monitoring
- MongoDB Atlas → Cluster → Metrics

---

## Troubleshooting

**Backend won't start:**
- Check `node index.js` works locally
- Verify MONGO_URI is correct
- Check for missing environment variables

**Frontend can't connect to API:**
- Verify VITE_API_URL includes `/api` path
- Check CORS settings in backend (should allow Vercel domain)
- Verify backend is running

**Payment not working:**
- Verify Razorpay credentials
- Check Razorpay test mode is disabled for live mode
- Verify payment signature verification logic

---

## Production Best Practices

1. **Security**
   - Always use HTTPS
   - Keep JWT_SECRET strong and random
   - Use environment variables for all secrets
   - Enable rate limiting in production
   - Use CORS whitelist

2. **Performance**
   - Enable gzip compression
   - Optimize images with Cloudinary
   - Use CDN for static assets
   - Enable caching headers

3. **Monitoring**
   - Set up error tracking (Sentry)
   - Monitor API response times
   - Track database query performance
   - Set up alerts for failures
