const KEY = "prakruti_enwr_certificate";

export type EnwrRecord = {
  uploaded: boolean;
  filename: string;
};

const DEFAULT_ON_FILE: EnwrRecord = {
  uploaded: true,
  filename: "ENWR-KA-FARMER-001.pdf",
};

export function getEnwrCertificate(): EnwrRecord {
  if (typeof window === "undefined") return DEFAULT_ON_FILE;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) {
      window.localStorage.setItem(KEY, JSON.stringify(DEFAULT_ON_FILE));
      return DEFAULT_ON_FILE;
    }
    return JSON.parse(raw) as EnwrRecord;
  } catch {
    return DEFAULT_ON_FILE;
  }
}

export function setEnwrCertificate(next: EnwrRecord): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(next));
}
