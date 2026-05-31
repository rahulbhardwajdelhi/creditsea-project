# GitHub Publish Guide

This workspace is not currently a git repository, so run these commands locally to publish two separate repos.

## 1) Initialize git once in root

```powershell
cd "C:\Users\werty\New folder (6)"
git init
git add .
git commit -m "CreditSea LMS monorepo"
```

## 2) Create and push backend repo

```powershell
git subtree split --prefix backend -b split-backend
git remote add backend-origin https://github.com/rahulbhardwajdelhi/creditsea-backend.git
git push backend-origin split-backend:main
```

## 3) Create and push frontend repo

```powershell
git subtree split --prefix frontend -b split-frontend
git remote add frontend-origin https://github.com/rahulbhardwajdelhi/creditsea-frontend.git
git push frontend-origin split-frontend:main
```

## 4) Optional cleanup branches

```powershell
git branch -D split-backend
git branch -D split-frontend
```

## GitHub repo URLs

- https://github.com/rahulbhardwajdelhi/creditsea-backend
- https://github.com/rahulbhardwajdelhi/creditsea-frontend
