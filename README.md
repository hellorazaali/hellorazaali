# Raza Ali — professional portfolio
A dependency-free, responsive static site. Includes the final two-page CV PDF with the corrected education section. No database, server-side code, npm install, environment variables, or Vercel build step required.

## Deploy on Vercel (easiest: Vercel Drop)
1. Sign in at https://vercel.com/ (or create a personal account).
2. Open https://vercel.com/drop and upload the provided ZIP, or drop the extracted site folder. The root index.html must be at the top level.
3. Select the appropriate personal project/team if prompted and allow the deployment to complete.
4. Open the generated production .vercel.app URL. Test the navigation, mobile layout, and Download CV button.
5. In your project's **Settings > Domains**, connect a custom domain if you have one. The production URL is the one to share with employers.

Vercel Drop documentation: https://vercel.com/docs/drop

## Alternative: GitHub + Vercel (recommended for ongoing code updates)
1. Extract the ZIP. Create a GitHub repository, e.g. raza-ali-portfolio.
2. Upload the **contents** of the extracted folder, including index.html, assets/, work/, experience/, resume/, and vercel.json, to its root.
3. Visit https://vercel.com/new, import the GitHub repository, and choose project name.
4. Select **Other** as Framework Preset if needed. Root Directory: repository root. Leave build and install commands empty. Output Directory: default/root (or "."). Deploy.
5. Future pushes to the production branch will redeploy automatically.

Git integration: https://vercel.com/docs/git

## Preview locally
Open a terminal in the extracted website folder and run:
  python -m http.server 8080
Then open http://localhost:8080/. Use python3 instead of python if needed.
Directly opening individual HTML files may not resolve directory-style URLs in all local file viewers; use the local HTTP server.

## Files
- index.html — landing page, summary, featured projects, practice and contact
- work/index.html — complete project portfolio and case studies
- experience/index.html — career timeline, education and technical toolkit
- resume/index.html — CV previews and download
- assets/style.css — visual system and responsive styles
- assets/script.js — accessible mobile navigation
- assets/documents/Raza_Ali_Professional_CV.pdf — PDF download
- assets/images/cv-page-1.png, cv-page-2.png — résumé previews
- assets/images/bizzmrk-preview.webp — supplied Bizzmrk project preview
- assets/images/helskin-lifestyle.webp — supplied HELSKIN prototype imagery
- assets/fonts — self-hosted open fonts with OFL license files

## Updating your CV
Replace assets/documents/Raza_Ali_Professional_CV.pdf with the new PDF (same filename). Update the two CV page preview PNGs to match. Update any changed career/education facts in the HTML pages, then redeploy. No backend contact form is present; contact links use email, LinkedIn and WhatsApp. The site includes personal contact details that will become public when deployed, as does the downloadable CV.
