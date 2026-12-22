export const ROLES = ["customer", "administrator", "staff", "venue"];

export const EVENT_MANAGER_ROLES = ["administrator", "staff"];

export const ADMIN_ROLES = ["administrator"];

export function isRole(value) {
  return ROLES.includes(value);
}

export function roleLabel(role) {
  const labels = {
    customer: "Customer",
    administrator: "Administrator",
    staff: "Staff",
    venue: "Venue personnel",
  };

  return labels[role] || "Unknown";
}

export function validateFullName(value) {
  const name = String(value || "").trim();

  if (name.length < 2 || name.length > 120) {
    return { ok: false, message: "Name must be 2 to 120 characters." };
  }

  // Letters only (plus spaces and the usual name punctuation . ' -). No digits.
  if (!/^[A-Za-zÀ-ÖØ-öø-ÿ .'-]+$/.test(name)) {
    return { ok: false, message: "Name can only contain letters — please remove any numbers or symbols." };
  }

  return { ok: true, value: name };
}

// Numbers only. Blank is allowed here (Settings/admin); the sign-up flow requires it separately.
export function validatePhone(value) {
  const phone = String(value || "").trim();

  if (!phone) {
    return { ok: true, value: null };
  }

  if (/[A-Za-z]/.test(phone)) {
    return { ok: false, message: "Contact number can only contain numbers." };
  }

  const cleaned = phone.replace(/[^\d+]/g, "");

  if (!/^\+?\d{7,15}$/.test(cleaned)) {
    return { ok: false, message: "Enter a valid contact number (7 to 15 digits)." };
  }

  return { ok: true, value: cleaned };
}

// Who may scan barcodes and admit bookings at the door, and who gets the
// back-office sidebar: administrators, staff, and venue personnel.
export const ADMISSION_ROLES = ["administrator", "staff", "venue"];