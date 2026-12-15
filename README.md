# Nadya Shafwah Amna Portfolio

A lightweight static personal portfolio built with HTML, CSS, and vanilla JavaScript. No build step or package installation is required.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page content, semantic sections, SEO metadata, and CV form markup |
| `style.css` | Design tokens, layout, responsive rules, themes, motion, and print styles |
| `script.js` | Navigation, theme toggle, reveal/parallax effects, and CV Generator behavior |
| `assets/Cuplikan layar 2026-12-15 222336.png` | Portrait used in the hero and about sections |
| `favicon.svg` | Browser tab icon |
| `robots.txt` | Allows search crawlers to access the site |
| `.github/workflows/deploy-pages.yml` | Publishes the static site to GitHub Pages from `main` |

## Run locally

Open `index.html` in a current browser, or serve this folder with any static-file server. Keep the `assets` folder beside `index.html`; the page uses relative paths.

There are no project dependencies. Inter and Space Grotesk are loaded from Google Fonts when a network connection is available; local system fonts are used as fallback.

## Update portfolio content

Most portfolio copy is written directly in `index.html`. Update its content only with details confirmed by Nadya. The design system and responsive styling live in `style.css`; interactive behavior lives in `script.js`.

The same portrait asset is used in both the hero and about sections. If replacing it, update both `<img>` references in `index.html`, preserve descriptive `alt` text and intrinsic dimensions, and include the asset in the GitHub Pages workflow.

## CV Generator

- The first page visit in each browser tab session shows a cinematic NADYA PORTFOLIO intro. Click or tap anywhere on it, or focus it and press Enter/Space, to continue to the portfolio home page; it never exits automatically.
- Complete the CV fields and choose a template; the preview updates as you type.
- Use the repeatable experience and skill controls to add, edit, or remove entries.
- The default CV data includes Nadya's verified profile, education, certifications, competencies, and languages.
- The form and optional profile photo are saved in this browser's `localStorage` under `nadya-portfolio-cv-v1`. This is local browser storage, not cloud backup.
- Use **Download CV (HTML)** for a standalone HTML file.
- Use **Print / Save PDF**, then select **Save as PDF** in the browser's print dialog for an A4 PDF.
- **Clear saved details** removes the saved CV data from this browser after confirmation.
- Do not enter passwords or other sensitive information. Clear saved details when using a shared device.

The contact section intentionally has no invented contact details or nonfunctional contact form.

## Checks and testing

After JavaScript changes, run:

```powershell
node --check .\script.js
```

Also inspect the VS Code Problems panel. Manually check the page at desktop, tablet, and narrow mobile widths; test the menu, theme toggle, CV save/restore, photo upload, export, and print flow. Reduced-motion behavior and the static page were checked in Chromium. Edge, Firefox, and physical mobile devices still need a separate verification pass.

## SEO and deployment

The page has a title, description, Open Graph title/description/type, a favicon, and `robots.txt`. A sitemap, canonical URL, and absolute Open Graph image URL are not included because the public URL is not yet known.

GitHub Pages is the selected host. The deployment workflow publishes only the page runtime files (not the README or unused original PNG), and expects a `main` branch and a repository configured to use GitHub Actions for Pages:

1. Create a GitHub repository and publish the project files, including the hidden `.github` folder, to its `main` branch. Git or GitHub Desktop can be used to publish the files.
2. In the repository, open **Settings → Pages** and set the build and deployment source to **GitHub Actions**.
3. Push to `main` or run **Deploy portfolio to GitHub Pages** from the **Actions** tab. Wait for the workflow to complete and use the published page URL shown in the deployment.
4. A custom domain is optional. Configure it later in Pages settings and with the domain provider; enable HTTPS when available.
5. Once the final public URL is known, add the canonical URL, absolute Open Graph image URL, and `sitemap.xml`; reference the sitemap from `robots.txt`.
6. Verify the home page, both portrait placements, favicon, `robots.txt`, CV download, and print-to-PDF on the deployed HTTPS URL.

The GitHub Pages workflow is ready, but no Git repository, remote, domain, or production URL is configured in this project yet. Git is not installed in the current environment, so the repository has not been published. Do not consider the site published until the workflow succeeds and the final URL has been verified.

## Backup and rollback

Before a future code or content change, create a dated archive outside the website folder so it cannot be served publicly. Keep at least one known-good archive. To roll back, extract the archive to a separate directory, compare its files, and restore only the required files after preserving the current version.

The project currently has no Git repository configured in this environment. The owner must create the GitHub repository and publish the project before the deployment workflow can run.

## Maintenance checklist

- Review content and links whenever Nadya provides verified updates.
- Re-test the CV Generator and responsive layout after changes to HTML, CSS, or JavaScript.
- Verify HTTPS, metadata, `robots.txt`, and sitemap after domain or hosting changes.
- Keep backups outside the public web root before each release.
