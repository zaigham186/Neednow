# NeedNow Deployment Checklist

Use this checklist to deploy NeedNow from development to production.

## Phase 1: Local Development ✅

- [x] Code is complete
- [x] All pages built
- [x] Authentication implemented
- [x] Database schema provided
- [x] Supabase integration ready
- [ ] npm install completed (waiting)
- [ ] `npm run dev` works locally
- [ ] Test all 6 core workflows
- [ ] Verify no console errors

## Phase 2: Supabase Setup

### Database
- [ ] Create Supabase account at supabase.com
- [ ] Create new project
- [ ] Wait for initialization
- [ ] Copy Project URL and Anon Key

### Database Tables & Policies
- [ ] Run provided SQL in Supabase SQL Editor
  - Create resource_offers table
  - Create help_requests table
  - Enable RLS on both tables
  - Create all RLS policies
  - Create indexes for performance
  - Enable Realtime on both tables

### Verification
- [ ] resource_offers table exists with all columns
- [ ] help_requests table exists with all columns
- [ ] RLS policies are set for both tables
- [ ] Realtime is enabled

## Phase 3: Configuration

### Environment Variables
- [ ] Copy `.env.local.example` to `.env.local` (or create new)
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL` from Supabase Project Settings
- [ ] Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` from Supabase Project Settings
- [ ] Verify keys are for ANON (never use service-role key)
- [ ] Do NOT commit `.env.local` to git

### Local Testing
- [ ] `npm run dev` starts without errors
- [ ] Homepage loads at http://localhost:3000
- [ ] Can navigate to /signup
- [ ] Can navigate to /login
- [ ] Sign up works (creates auth user in Supabase)
- [ ] Login works with created account
- [ ] Publish resource works (data appears in Supabase)
- [ ] Resource appears on homepage
- [ ] Can request a resource
- [ ] Real-time request appears in provider dashboard (no refresh)

## Phase 4: Production Build

```bash
npm run build
npm run lint
```

- [ ] Build completes with no errors
- [ ] No TypeScript errors
- [ ] No ESLint warnings (optional to fix)
- [ ] `.next` folder created
- [ ] No 404 or 500 errors in build output

## Phase 5: Git Setup

```bash
git init
git add .
git commit -m "Initial NeedNow MVP commit"
git remote add origin <your-repo-url>
git push -u origin main
```

- [ ] Repository created on GitHub/GitLab/Azure
- [ ] All code committed (except node_modules, .env.local, .next)
- [ ] `.gitignore` includes sensitive files
- [ ] Code pushed to remote

## Phase 6: Vercel Deployment

### Create Vercel Project
- [ ] Go to vercel.com and sign in
- [ ] Click "Add New" → "Project"
- [ ] Import your git repository
- [ ] Select your repository
- [ ] Click "Import"

### Configure Environment Variables in Vercel
- [ ] In Vercel project settings → Environment Variables
- [ ] Add `NEXT_PUBLIC_SUPABASE_URL`
- [ ] Add `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Save environment variables
- [ ] Trigger redeploy

### Deploy
- [ ] Click "Deploy"
- [ ] Wait for build to complete (2-5 minutes)
- [ ] Check deployment status is "Ready"
- [ ] Get production URL

## Phase 7: Production Testing

### Functionality
- [ ] Production app loads
- [ ] Homepage displays resources
- [ ] Sign up works
- [ ] Login works
- [ ] Can publish a resource
- [ ] Resource appears immediately on homepage
- [ ] Can request a resource
- [ ] Real-time request appears in provider dashboard

### Performance
- [ ] Page load time < 2 seconds
- [ ] Images load correctly
- [ ] No console errors in browser DevTools
- [ ] Mobile view responsive and functional

### Security
- [ ] No sensitive data in environment
- [ ] Auth tokens stored securely
- [ ] RLS policies protecting data
- [ ] Only authenticated users can publish/request

## Phase 8: Post-Deployment

### Monitoring
- [ ] Set up Sentry or error tracking (optional)
- [ ] Monitor Vercel deployment logs
- [ ] Watch for user errors

### Database
- [ ] Backup Supabase database
- [ ] Enable automated backups
- [ ] Configure rate limiting if needed

### Documentation
- [ ] Update README with production URL
- [ ] Document deployment process for team
- [ ] Create runbook for common issues

## Phase 9: Optional Enhancements (Post-MVP)

- [ ] Enable email notifications
- [ ] Add user profile pages
- [ ] Implement user ratings/reviews
- [ ] Add map view
- [ ] Implement search filtering
- [ ] Add dark mode
- [ ] Optimize images
- [ ] Add PWA support
- [ ] Implement analytics

## Troubleshooting

### "Cannot find Supabase credentials"
- Check `.env.local` exists and has both variables
- Verify variables start with `NEXT_PUBLIC_`
- Check keys are from "Anon" not "Service Role"
- Restart dev server after adding env vars

### "No resources showing on homepage"
- Check resource_offers table exists in Supabase
- Verify RLS policy allows SELECT for everyone
- Check you've published at least one resource
- Check database connection is working

### "Real-time requests not appearing"
- Check Realtime is enabled on help_requests table in Supabase
- Verify RLS policies are correct
- Check browser console for subscription errors
- Try refreshing page (should still work, just checking)

### "Build fails on Vercel"
- Check all environment variables are set
- Verify no TypeScript errors locally
- Check package.json has all dependencies
- Review Vercel build logs for specific error

### "Users getting signed out"
- Check session persistence is working
- Verify auth context is wrapping entire app
- Check localStorage not being cleared
- Restart app and try again

## Production URLs

```
App: https://[your-vercel-url].vercel.app
Admin: N/A (use provider dashboard)
API: Supabase backend (no direct API calls needed)
```

## Rollback Plan

If production breaks:

1. Check Vercel deployment logs
2. If code issue: `git revert <commit>` and redeploy
3. If data issue: Restore Supabase backup
4. If auth issue: Check Supabase auth config

## Support

**Documentation**: See README.md
**Quick Setup**: See QUICKSTART.md
**Implementation Details**: See IMPLEMENTATION_SUMMARY.md

---
**Deployment Owner**: [Your Name]
**Date Deployed**: [Date]
**Production URL**: [URL]
**Status**: 🟢 Live / 🟡 Testing / 🔴 Down
