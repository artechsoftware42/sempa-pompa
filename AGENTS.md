<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Admin content and media

Unless the user explicitly requests an exception, all uploaded content (icons, images, GIFs, videos, and other files) is shared across languages. Keep media controls together in the bottom “Görseller” area of each section; do not embed upload controls among translated text fields. Changing languages must never require uploading or selecting the same media again. Store shared media separately from localized text.

Do not add alternative-text (alt) input fields to the admin editor unless the user explicitly requests them. Existing accessibility labels may remain internal.

## Admin card types

Use turquoise, initially collapsed cards for addable/removable list items. Use reddish-purple, initially collapsed cards for fixed list items; their content can be edited but they cannot be removed. Keep this distinction across page editors. Protected items inside otherwise addable lists (for example Contact's first All sales region) use the fixed purple style.

All turquoise list-item cards must support drag-and-drop reordering via the shared sortable editor, including future card lists. Keep purple fixed items anchored in their positions. Keep pointer dragging on a dedicated handle so normal form editing and page scrolling remain available. Office latitude/longitude controls belong inside each turquoise office card; their values remain shared across languages.

Add, remove, and reorder operations on turquoise lists are shared across all four languages, including nested lists and future list types. Preserve existing translations by stable item ID. Use the common shared-list operations and atomic four-locale revisions, never a locale-only array mutation. New translations may use the author text until edited. Keep category/reference IDs and media shared while translated labels remain independent.

## Action button destinations
Unless an action submits data (for example Send/email forms), every Apply, View All and View action must have an editable destination in admin and a real link on the public site. Use the shared page/section link picker. Preserve Send submission behavior and career vacancy preselection when Apply targets the application form.

## Localized public routing

Public page URLs must use the /en, /tr, /es or /ru prefix. Use src/components/routing/SiteLink, SiteAnchor and useSiteRouter for public navigation, and useSitePathname for canonical page-specific appearance. Store stable canonical page and section identities in CMS destinations; resolve editable translated paths through RoutingProvider. Do not generate new public ?lang= links. Admin editor query parameters remain independent. Register new public sections in link-targets and safely merge their defaults into site_routing without replacing administrator settings.
