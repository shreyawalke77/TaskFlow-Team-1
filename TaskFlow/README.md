# Task Flow - Team Management System

React and Vite front end for the Task Flow Login, Dashboard and Team page. The supplied teammate prototype is included without edits for the other pages.

## Run in VS Code

1. Extract the ZIP file.
2. Open the `task-flow-dashboard` folder in VS Code.
3. Open Terminal > New Terminal.
4. Run `npm install`.
5. Run `npm run dev`.
6. Open the local address printed by Vite.

## Main files

- `src/Login.jsx` - login form and role selection.
- `src/Dashboard.jsx` - task totals, completion, upcoming deadlines and activity.
- `src/Team.jsx` - member list, add and remove controls for Team Leaders.
- `src/App.jsx` - page selection and the original prototype frame.
- `src/theme.js` - the three shared theme colours.
- `src/styles.css` - page layout, responsive rules, hover states and transitions.

## Style rules used by the React pages

- Figtree is the only font family.
- The three theme colours are navy (`#151d3b`), indigo (`#3346d3`) and light grey (`#f3f5fa`).
- There is one `:root` rule in `src/styles.css`.
- No CSS custom properties are used.
- Every CSS `display` declaration uses `flex`; CSS Grid is not used.
- The stylesheet uses one shared theme object from `src/theme.js` for the React page colours.

CSS cannot make section-specific colours reusable from `:root` without CSS custom properties. Since custom properties are excluded, `theme.js` is the single place to change the shared navy, indigo and light-grey values. `main.jsx` applies those same values to the document root when the app starts; the `:root` rule keeps the global font, default colors and box-sizing.

## Teammate files

The original HTML and README are stored in `public/teammate-original/` byte-for-byte as supplied. They have not been edited. Board, My Tasks, Projects and Reports continue to open from that prototype, so the prototype's own internal CSS is not covered by the new React stylesheet rules.

## Data storage

This is a front-end demonstration. Login information is not checked against a server. Session and workspace data use this browser's localStorage. Team membership changes remain after refresh in the same browser profile, but are not synchronised across different devices. A backend and database are required for shared team accounts.

When a Team Leader removes a member, the name is recorded as removed and their open tasks are reassigned to that Team Leader. The signed-in Team Leader cannot remove their own account.
