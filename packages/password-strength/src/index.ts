import { createPasswordEstimator } from './estimate.js';
import type { PasswordEstimator, PasswordEstimatorOptions } from './estimate.js';

export { createPasswordEstimator, PASSWORD_MIN_SCORE } from './estimate.js';
export type {
  PasswordEstimator,
  PasswordEstimatorOptions,
  PasswordScore,
  PasswordStrength,
} from './estimate.js';
export type { PasswordReason } from './matches.js';

/**
 * An estimator with this package's list of common passwords (about 20 KB), which a page loads when
 * it calls this: the first time a new password is typed, not with the form. Make it once and keep it.
 */
export async function loadPasswordEstimator(
  options: Omit<PasswordEstimatorOptions, 'common'> = {},
): Promise<PasswordEstimator> {
  const { commonPasswords } = await import('./common.js');

  return createPasswordEstimator({ ...options, common: commonPasswords });
}
