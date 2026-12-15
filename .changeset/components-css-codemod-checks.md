---
'@jobber-space/components': patch
---

The codemod to the CSS looks (`codemod/css.mjs`) takes `tv` and `VariantProps` from `tailwind-variants/lite`, the build
the kit's own was: an app already moved to `tailwind-variants` changes the import by hand. It renames `data-appearance`
only on Radio and RowList, which wrote it, and leaves an app's own. It now lists what breaks with no type error: a shared
look under a variant (`max-md:scroll-fade-x`), a theme variable under its old Tailwind name
(`var(--background-color-surface)`), a colour utility that takes a component's hover and pressed colours away, and
SidebarBrand's frame and mark. The README says what to write instead, and lists `scroll-fade-x` and `scroll-fade-y` among
the shared looks.
