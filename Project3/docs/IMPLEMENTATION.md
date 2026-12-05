# PlatePledge Implementation

## Remaining work for the final developer

1. Add URL-based routing and browser-history behavior for the home, business, and nonprofit workspaces. Current navigation changes local app state only, so a page refresh does not restore the selected screen.
2. Replace the component-owned seed/state flow with the planned fake Svelte-side backend or shared data service. Persist listings, templates, profiles, and lifecycle changes between refreshes, and define how demo reset works.
3. Complete template management as independent create, edit, and delete operations. Currently the template form is part of the publish flow: saving a new template also publishes a donation, and editing a saved template publishes a new donation.
4. Derive impact totals, partner counts, badge milestones, and completed-donation history from shared donation data rather than the intentionally simulated display values.