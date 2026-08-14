export interface LocationFieldValues {
  district: string;
  taluk: string;
  hobli: string;
  village: string;
}

export interface LocationFieldErrors {
  district?: string;
  taluk?: string;
  village?: string;
}

export function validateLocationFields(
  values: LocationFieldValues,
  options?: { villageRequired?: boolean },
): LocationFieldErrors {
  const errors: LocationFieldErrors = {};
  const villageRequired = options?.villageRequired ?? true;

  if (!values.district.trim()) {
    errors.district = "Please select your district.";
  }
  if (!values.taluk.trim()) {
    errors.taluk = "Please enter your taluk.";
  }
  if (villageRequired && !values.village.trim()) {
    errors.village = "Please enter your village.";
  }

  return errors;
}

export function hasLocationFieldErrors(errors: LocationFieldErrors): boolean {
  return Boolean(errors.district || errors.taluk || errors.village);
}
