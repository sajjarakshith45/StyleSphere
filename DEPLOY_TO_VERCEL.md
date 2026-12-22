# Deploy StyleSphere to Vercel

This project uses Vite + React. The Vercel configuration is included in `vercel.json`.

## Before deployment

1. Install a current Node.js LTS release (Node 20.19+ or 22.12+ is recommended for the Vite version in this project).
2. From this folder, run:

   ```bash
   npm install
   npm run build
   ```

3. Confirm that the `dist` folder is generated successfully.

## Deploy with GitHub

1. Create a GitHub repository and push the contents of this `StyleSphere` folder to it.
2. Sign in at https://vercel.com/ using GitHub.
3. Choose **Add New → Project**, then import the StyleSphere repository.
4. Vercel should detect Vite. The project settings are:
   - Framework preset: Vite
   - Root directory: `./`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
5. Select **Deploy**.

`vercel.json` includes an SPA rewrite so React Router routes (for example `/admin/login` and `/style-lab`) resolve to the React application when opened directly or refreshed.

## After deployment

Test the homepage and refresh nested routes such as `/shop`, `/admin/login`, `/admin/dashboard`, and `/style-lab`.

## Important project limitations

This source archive is a frontend application. The admin login and store-management modules are browser-side demo functionality, not secure server-side authentication or shared multi-user data. Do not use the demo credentials or local-storage admin session to protect a real store. A production store needs a backend, server-side authorization, a database, and payment-provider integration.
