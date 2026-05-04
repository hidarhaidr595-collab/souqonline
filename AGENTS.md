# Project Guidance

## User Preferences

[No preferences yet]

## Verified Commands

**Frontend** (run from `src/frontend/`):

- **install**: `pnpm install --prefer-offline`
- **typecheck**: `pnpm typecheck`
- **lint fix**: `pnpm fix`
- **build**: `pnpm build`

**Backend** (run from `src/backend/`):

- **install**: `mops install`
- **typecheck**: `mops check --fix`
- **build**: `mops build`


**Admin Dashboard** (run from `src/admin/`):

- **install**: `pnpm install --prefer-offline`
- **typecheck**: `pnpm typecheck`
- **build**: `pnpm build`

**Backend and frontend integration** (run from root):

- **generate bindings**: `pnpm bindgen` This step is necessary to ensure the frontend can call the backend methods.

## Learnings

- Admin app in `src/admin/` requires `src/admin/src/declarations/` (copy of frontend declarations) for the backend.ts imports to resolve during build.
- Admin app `vite.config.ts` aliases `declarations` to `../frontend/src/declarations` but `backend.ts` uses relative `./declarations/` so local copies are also needed.
- CSS opacity modifier syntax `border-border/50` fails with OKLCH tokens in Tailwind v3; use `border-border` without opacity modifiers in @apply rules.
