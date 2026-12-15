# Basic React Template

To get started:

- npm install
- npm run start

# Github Pages

This repo uses an action workflow to automatically deploy anything pushed to the main or master branch.

To setup, you must:

- Open `vite.config.ts` and edit the `base` property to read `/<your-repo-name>/`
- In Github, go to your repo > Settings > Pages > Build and Deployment and under the Source dropdown, choose Github Actions

The Pages workflow also needs these GitHub Actions configuration values so Vite can include the Supabase connection settings in the client build:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Add them under **Settings > Secrets and variables > Actions > Variables** (or save them as Actions secrets with the same names). The publishable key is intended for client applications; never use a Supabase service-role key here. Database access must be protected with Supabase Row Level Security.

# Assets

Drop your assets under the public folder, which is accessed in paths with a leading forward slash e.g `'/models/my-model.fbx'`
