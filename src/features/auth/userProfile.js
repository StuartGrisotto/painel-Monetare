const PROFILE_PREFIX = "monetare.user.profile";

function getProfileKey(user) {
  if (!user) return null;
  const uidOrEmail = user.uid || user.email;
  return uidOrEmail ? `${PROFILE_PREFIX}.${uidOrEmail}` : null;
}

export function deriveFullNameFromEmail(email) {
  if (!email) return "";
  return email.split("@")[0] || "";
}

export function getUserProfile(user) {
  const key = getProfileKey(user);
  const email = user?.email || "";
  const fallback = {
    fullName: deriveFullNameFromEmail(email),
    phone: "",
  };

  if (!key) return fallback;

  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      fullName: parsed.fullName ?? fallback.fullName,
      phone: parsed.phone ?? fallback.phone,
    };
  } catch {
    return fallback;
  }
}

export function saveUserProfile(user, profile) {
  const key = getProfileKey(user);
  if (!key) return;

  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        fullName: profile.fullName ?? "",
        phone: profile.phone ?? "",
      })
    );
    window.dispatchEvent(new Event("monetare-profile-updated"));
  } catch {
    // ignore storage errors
  }
}

export function getInitials(nameOrEmail) {
  const value = (nameOrEmail || "").trim();
  if (!value) return "U";

  const parts = value.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return value.slice(0, 2).toUpperCase();
}
