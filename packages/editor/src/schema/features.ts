import { flattenExtensions, getExtensionField } from '@tiptap/core';
import type { Extensions } from '@tiptap/core';

/*
 * A feature is what a text may hold beyond what every text has: its nodes and marks here,
 * and apart from them its tool and behaviour in the editor (`defineEditorFeature`) and its
 * look in the reader (`defineViewFeature`). The schema's part runs in Node: no React, no DOM.
 */

/** Where the kit's own features stand among the extensions: their place in the schema. */
export type BuiltInFeatureName = 'headings' | 'quotes' | 'tables' | 'media';

const builtInNames: readonly string[] = [
  'headings',
  'quotes',
  'tables',
  'media',
] satisfies BuiltInFeatureName[];

/** Marks the kit's own features; kept by the spread that adds an editor's or a view's part. */
const builtIn = Symbol('built-in feature');

/** A feature's schema: what the editor, the reader and the check all know of it. */
export interface TextFeature<Name extends string = string> {
  /** Its name, one of a kind in an editor. */
  readonly name: Name;
  /** Its Tiptap nodes and marks. */
  readonly extensions: Extensions;
  /** @internal */
  readonly [builtIn]?: true;
}

export interface TextFeatureOptions<Name extends string> {
  name: Name;
  /**
   * The nodes and marks, in the order they take among themselves. They come after every one
   * of the kit's, so their `priority` is 100 (Tiptap's default) at most. A plain extension
   * may come along; one with global attributes changes what the kit's own nodes store.
   */
  extensions: Extensions;
}

/**
 * A feature of the app's own, its schema: call it once, outside components, and give it to
 * `createTextSchema`, and its parts to `createTextEditor` and `createTextView`. What it
 * stores is the app's to keep: its name, its nodes' names and attributes never change once a
 * text has them.
 */
export function defineFeature<const Name extends string>({
  name,
  extensions,
}: TextFeatureOptions<Name>): TextFeature<Name> {
  if (builtInNames.includes(name)) {
    throw new Error(`Feature "${name}": the name is the kit's own feature's. Take another.`);
  }

  if (!/^[a-z][\w-]*$/i.test(name)) {
    throw new Error(`Feature "${name}": a name is a word of letters, digits, "-" and "_".`);
  }

  return { name, extensions };
}

/** One of the kit's own features. */
export function builtInFeature<const Name extends BuiltInFeatureName>(
  name: Name,
  extensions: Extensions,
): TextFeature<Name> {
  return { name, extensions, [builtIn]: true };
}

export function isBuiltIn(feature: TextFeature): boolean {
  return feature[builtIn] === true;
}

/** The names of the nodes and marks among the extensions, in their order. */
export function schemaNames(extensions: Extensions): string[] {
  return flattenExtensions(extensions)
    .filter((extension) => extension.type === 'node' || extension.type === 'mark')
    .map((extension) => extension.name);
}

/** The names every text has, whatever its features: filled by `extensions.ts`. */
type TakenNames = ReadonlySet<string>;

/**
 * The features as given, checked: each a feature, its name once, its nodes and marks no one
 * else's and after the kit's in the schema. Errors name the feature.
 */
export function checkedFeatures<Feature extends TextFeature>(
  features: readonly Feature[],
  everyText: TakenNames,
): readonly Feature[] {
  const names = new Set<string>();
  const owners = new Map<string, string>([...everyText].map((name) => [name, 'every text']));

  features.forEach((feature: unknown, index) => {
    if (typeof feature === 'function') {
      throw new Error(
        `features[${index}] is the function "${feature.name}": call it, "${feature.name}()".`,
      );
    }

    if (!isFeature(feature)) {
      throw new Error(`features[${index}] is not a feature: it comes from defineFeature.`);
    }

    const { name, extensions } = feature;

    if (names.has(name)) {
      throw new Error(`Feature "${name}" is given twice.`);
    }

    names.add(name);

    for (const extension of flattenExtensions(extensions)) {
      if (extension.type !== 'node' && extension.type !== 'mark') {
        continue;
      }

      const owner = owners.get(extension.name);

      if (owner !== undefined) {
        throw new Error(
          `Feature "${name}": the ${extension.type} "${extension.name}" is already in ${owner === 'every text' ? owner : `feature "${owner}"`}.`,
        );
      }

      owners.set(extension.name, name);

      const priority = (getExtensionField(extension, 'priority') as number | undefined) ?? 100;

      if (!isBuiltIn(feature) && priority > 100) {
        throw new Error(
          `Feature "${name}": the ${extension.type} "${extension.name}" has priority ${priority}. ` +
            `Above 100 it would come before the kit's own in the schema, which stored texts depend on.`,
        );
      }
    }
  });

  return features;
}

function isFeature(value: unknown): value is TextFeature {
  const feature = value as Partial<TextFeature> | null | undefined;

  return (
    typeof feature === 'object' &&
    feature !== null &&
    typeof feature.name === 'string' &&
    Array.isArray(feature.extensions)
  );
}

/**
 * The app's own features, in the order of the schema: by name, whatever order they are given
 * in, so an editor, a reader and a check written apart agree.
 */
export function ownFeatures<Feature extends TextFeature>(features: readonly Feature[]): Feature[] {
  return features
    .filter((feature) => !isBuiltIn(feature))
    .toSorted((a, b) => (a.name < b.name ? -1 : 1));
}
