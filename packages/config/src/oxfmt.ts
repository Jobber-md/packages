import type { OxfmtConfig } from 'oxfmt';

export interface FormatOptions {
  /** A project's own packages (`@acme/**`): a group of their own, between npm's and the file's own. */
  workspace?: readonly string[];
  /**
   * Side-effect imports that stand first, alone, such as `server-only`: they say where the file
   * runs, so they come before everything else.
   */
  first?: readonly string[];
  /** Files the formatter leaves alone, beside the lockfile and generated Next types. */
  ignorePatterns?: readonly string[];
}

/**
 * The shared formatting: 100 columns, single quotes, trailing commas, imports sorted in groups
 * (builtin, npm, the project's own packages, its own paths, relatives; a stylesheet last), and
 * package.json sorted. oxfmt has no `extends`: a project's config spreads this one and adds its
 * own options, such as Tailwind class sorting against its stylesheet.
 */
export function formatConfig({
  workspace = [],
  first = [],
  ignorePatterns = [],
}: FormatOptions = {}): OxfmtConfig {
  return {
    printWidth: 100,
    singleQuote: true,
    trailingComma: 'all',
    sortImports: {
      // Side-effect imports join the sort, so that what stands first and a stylesheet have a
      // fixed place.
      sortSideEffects: true,
      customGroups: [
        ...(first.length > 0 ? [{ groupName: 'first', elementNamePattern: [...first] }] : []),
        ...(workspace.length > 0
          ? [{ groupName: 'workspace', elementNamePattern: [...workspace] }]
          : []),
      ],
      groups: [
        ...(first.length > 0 ? ['first'] : []),
        'side_effect',
        'builtin',
        'external',
        ...(workspace.length > 0 ? ['workspace'] : []),
        ['internal', 'subpath'],
        ['parent', 'sibling', 'index'],
        'unknown',
        'side_effect_style',
      ],
    },
    sortPackageJson: true,
    ignorePatterns: ['pnpm-lock.yaml', '**/next-env.d.ts', '.agents/**', ...ignorePatterns],
  };
}
