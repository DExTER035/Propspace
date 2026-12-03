# Deployment & Release Checklist: GitHub & Vercel

This document outlines the strict quality gates, environment specifications, and release procedures for PropSpace.

---

## 1. Local Pre-Release Gate (Mandatory Before Push)

Before committing or pushing to the remote repository ([https://github.com/DExTER035/Propspace](https://github.com/DExTER035/Propspace)), execute and verify every step below:

- [ ] **1. Clean Build Execution:**
  ```bash
  npm run build
  ```
  *Result must show zero TypeScript errors and successful Rollup chunk generation.*
- [ ] **2. Automated Test Run:**
  ```bash
  node scripts/test-generator.mjs
  ```
  *All 5 acceptance tests must pass with exit code 0.*
- [ ] **3. Git Status Inspection:**
  ```bash
  git status
  ```
  *Ensure no untracked secrets, credentials, `.env*` files, or temporary cache files are staged.*
- [ ] **4. `.gitignore` Verification:**
  *Confirm `node_modules/`, `dist/`, and `.env` are strictly excluded.*
- [ ] **5. Localhost Feature Sanity Check:**
  *Verify that mode switching, Dynamic Property Builder, and inventory status toggles function properly on `localhost:5173`.*

---

## 2. Vercel Build & Environment Configuration

### 2.1 Project Settings
- **Framework Preset:** `Vite`
- **Root Directory:** `./` (or project root)
- **Build Command:** `npm run build` (runs `tsc -b && vite build`)
- **Output Directory:** `dist`
- **Install Command:** `npm install`
- **Node.js Version:** `20.x` or `22.x`

### 2.2 Environment Variables
| Variable Name | Required in Stage 2? | Purpose |
| :--- | :---: | :--- |
| `VITE_APP_ENV` | Optional | Set to `'production'` on Vercel. |
| `VITE_SUPABASE_URL` | **No** (Future Stage) | Remote Supabase project URL (not required currently). |
| `VITE_SUPABASE_ANON_KEY` | **No** (Future Stage) | Supabase client anon key (not required currently). |

*Security Invariant: No real secrets or database passwords are embedded in client code.*

---

## 3. Post-Deployment Verification Steps

After Vercel completes deployment:
1. **Hash-Based Route Stability:**
   - Test navigating to `/#/home` $\rightarrow$ Page loads without 404.
   - Test navigating to `/#/explore` $\rightarrow$ Search and filters populate.
   - Test navigating to `/#/owner/dashboard` $\rightarrow$ Owner Hub loads.
   - Test navigating to `/#/owner/add-property` $\rightarrow$ Dynamic Property Builder wizard mounts.
2. **Page Refresh Test (F5):**
   - Refresh while on `/#/owner/properties` $\rightarrow$ Confirm the page does not throw a 404 or white screen.
3. **Browser History Test:**
   - Test browser Back and Forward buttons across modes; verify history state transitions cleanly.
4. **Mobile Responsiveness:**
   - Test on mobile viewport ($375\text{px}$ - $425\text{px}$); verify hamburger menu, modal responsiveness, and builder stepper.

---

## 4. Rollback & Contingency Plan

If an issue occurs in production:
1. **Instant Vercel Rollback:**
   - Navigate to the Vercel Dashboard $\rightarrow$ Deployments tab.
   - Locate the previous successful deployment and click **"Promote to Production"**.
2. **Git Revert:**
   - On local branch, revert the faulty commit:
     ```bash
     git revert <commit-hash>
     npm run build
     ```
   - Push the revert commit after team verification.
   - Never force-push (`git push --force`) to overwrite remote history.

