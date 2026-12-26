# GEMINI Rules for Sudoku Project

## CRITICAL DEPLOYMENT RULES
- **LIVE GAME:** This game is live in production.
- **NO DIRECT PUSH:** NEVER commit, push, or force push directly to the `main` branch.
- **BRANCHING:** Always make changes in the current active development branch or create a new branch like `fix/production-stabilization` off `main`.
- **VALIDATION:** Run build/typecheck (`npm run build` or equivalent) after EVERY fix. DO NOT commit or push code that fails to compile.
- **RETRIES:** Maximum 3 attempts for resolving a single bug. Do not infinite loop. If a bug persists, document and report it.
- **PUSH CHECK:** Before `git push`, verify remote access (`git remote -v`). If interactive authentication is required and you cannot resolve it non-interactively, keep commits local and report the missing git permissions to the user.
