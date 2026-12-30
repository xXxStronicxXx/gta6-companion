import { validateProfile } from "./validation.js";

/**
 * Builds a normalized local profile after validating user input.
 * Persistence is intentionally handled by the caller.
 */
export function buildProfile(input = {}, updatedAt = new Date().toISOString()) {
  const validation = validateProfile(input);
  if (!validation.valid) return validation;
  return {
    valid: true,
    value: {
      name: validation.value.name,
      bio: validation.value.bio,
      avatarStyle: validation.value.avatarStyle,\n      avatarData: validation.value.avatarData,\n      background: validation.value.background,
      updatedAt
    }
  };
}
