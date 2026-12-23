import * as fs from 'fs';
import * as path from 'path';

/**
 * Looks for the first of `names` that exists in `from` or in the closest of its parent directories.
 *
 * This used to be loaded from `@angular/cli/src/utilities/find-up`, which is a private file
 * that Angular CLI stopped shipping in 22.3.
 */
export function findUp(names: string | string[], from: string): string | null {
  const filenames = Array.isArray(names) ? names : [names];
  let directory = path.resolve(from);

  for (;;) {
    for (const filename of filenames) {
      const candidate = path.join(directory, filename);
      if (fs.existsSync(candidate)) return candidate;
    }

    const parent = path.dirname(directory);
    // `dirname` returns the same path once the root is reached.
    if (parent === directory) return null;
    directory = parent;
  }
}
