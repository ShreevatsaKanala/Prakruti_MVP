const FIELD_MESSAGES: Record<string, string> = {
  district: "Please select your district.",
  taluk: "Please enter your taluk.",
  hobli: "Please enter hobli.",
  village: "Please enter your village.",
  full_name: "Please enter your full name.",
  farm_name: "Please enter your farm name.",
  area: "Please enter a valid farm area.",
};

export function formatApiErrorMessage(body: unknown, status: number, fallback = "Request failed."): string {
  if (status === 0) {
    return "Unable to connect to Prakruti. Please check that the backend is running.";
  }
  if (status === 401) {
    return "Your session has expired. Please log in again.";
  }
  if (status >= 500) {
    return "Something went wrong while saving your farm details. Please try again.";
  }

  if (typeof body === "object" && body !== null && "detail" in body) {
    const detail = (body as { detail: unknown }).detail;
    if (typeof detail === "string") {
      return detail;
    }
    if (Array.isArray(detail)) {
      for (const item of detail) {
        if (typeof item !== "object" || item === null) continue;
        const loc = (item as { loc?: unknown }).loc;
        const field =
          Array.isArray(loc) && loc.length > 0 ? String(loc[loc.length - 1]) : undefined;
        if (field && FIELD_MESSAGES[field]) {
          return FIELD_MESSAGES[field];
        }
        const msg = (item as { msg?: unknown }).msg;
        if (typeof msg === "string" && msg.length > 0) {
          return msg;
        }
      }
    }
  }

  return fallback || "Request failed.";
}
