const PLATFORMS = new Set(["xbox", "playstation", "pc", "nintendo", "other"]);

export function validateProfile(input = {}) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const bio = typeof input.bio === "string" ? input.bio.trim() : "";
  if (name.length < 1 || name.length > 40) {
    return { valid: false, message: "Der Spielername muss zwischen 1 und 40 Zeichen lang sein." };
  }
  const avatarStyle = ["initials", "pilot", "ghost", "crown", "bolt", "orbit"].includes(input.avatarStyle) ? input.avatarStyle : "initials";
  if (bio.length > 300) {
    return { valid: false, message: "Deine Bio darf höchstens 300 Zeichen enthalten." };
  }
  const background = ["graphite", "arena", "forest", "sunset"].includes(input.background) ? input.background : "graphite";
  const allowedImagePrefix = typeof input.avatarData === "string" && ["data:image/png;base64,", "data:image/jpeg;base64,", "data:image/webp;base64,"].some(prefix => input.avatarData.startsWith(prefix));
  const avatarPayload = typeof input.avatarData === "string" ? input.avatarData.slice(input.avatarData.indexOf(",") + 1) : "";
  const avatarData = allowedImagePrefix && /^[A-Za-z0-9+/=]+$/.test(avatarPayload) && input.avatarData.length <= 700000 ? input.avatarData : "";
  if (input.avatarData && !avatarData) return { valid: false, message: "Das Profilbild ist ungültig oder zu groß." };
  return { valid: true, value: { name, bio, avatarStyle, avatarData, background } };
}

export function validateGame(input = {}) {
  const name = typeof input.name === "string" ? input.name.trim() : "";
  const platform = typeof input.platform === "string" ? input.platform : "";
  if (name.length < 1 || name.length > 100) {
    return { valid: false, message: "Der Spielname muss zwischen 1 und 100 Zeichen lang sein." };
  }
  if (!PLATFORMS.has(platform)) {
    return { valid: false, message: "Bitte wähle eine gültige Plattform aus." };
  }
  return { valid: true, value: { name, platform } };
}
