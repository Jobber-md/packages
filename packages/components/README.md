# @jobber-space/components

React components on [ui-sdk](https://github.com/vercel-labs/ui) and Tailwind CSS 4, with their theme. Part of
[web-kit](https://github.com/Jobber-md/web-kit), by Jobber Space SRL.

```sh
pnpm add @jobber-space/components
```

```css
@layer ui-sdk;

@import 'tailwindcss';
@import '@jobber-space/components/theme.css';
```

```tsx
import { Button } from '@jobber-space/components/button';
```

Each component is its own entry, `@jobber-space/components/<component>`; `@jobber-space/components/utils` has `cn` and
`tv`. React 19 and Tailwind CSS 4. MIT.
