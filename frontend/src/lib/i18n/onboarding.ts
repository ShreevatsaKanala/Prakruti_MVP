import type { Locale } from "@/lib/i18n/locale";

type OnboardingMessages = {
  languageTitle: string;
  languageSubtitle: string;
  profileTitle: string;
  profileSubtitle: string;
  fullNameLabel: string;
  phoneLabel: string;
  locationTitle: string;
  locationSubtitle: string;
  districtLabel: string;
  talukLabel: string;
  hobliLabel: string;
  villageLabel: string;
  useLocation: string;
  landTitle: string;
  landSubtitle: string;
  farmNameLabel: string;
  areaLabel: string;
  unitLabel: string;
  ownershipLabel: string;
  ownershipOwn: string;
  ownershipLease: string;
  plotCountLabel: string;
  soilTitle: string;
  soilSubtitle: string;
  plotLabel: string;
  irrigationTitle: string;
  irrigationSubtitle: string;
  waterSourceLabel: string;
  historyTitle: string;
  historySubtitle: string;
  previousSeasonCrop: string;
  seasonBeforeCrop: string;
  seasonTitle: string;
  seasonSubtitle: string;
  alreadySownQuestion: string;
  alreadySownYes: string;
  alreadySownNo: string;
  cropLabel: string;
  cropAgeLabel: string;
  cropConditionLabel: string;
  ageUnder1Month: string;
  age1To2Months: string;
  ageOver2Months: string;
  conditionHealthy: string;
  conditionSomeProblems: string;
  conditionNotSure: string;
  conditionSeriousLosses: string;
  completeTitle: string;
  completeSubtitle: string;
  completeCta: string;
  back: string;
  continue: string;
  saving: string;
  progressLabel: string;
  errorGeneric: string;
  talukPlaceholder: string;
  villagePlaceholder: string;
  hobliPlaceholder: string;
};

const en: OnboardingMessages = {
  languageTitle: "Choose your language",
  languageSubtitle: "Prakruti will use this across your farming journey.",
  profileTitle: "Your profile",
  profileSubtitle: "Tell us who you are. Your phone number is already verified.",
  fullNameLabel: "Full name",
  phoneLabel: "Phone number",
  locationTitle: "Farm location",
  locationSubtitle: "Select your district and village in Karnataka.",
  districtLabel: "District",
  talukLabel: "Taluk",
  hobliLabel: "Hobli (optional)",
  villageLabel: "Village",
  useLocation: "Use device location",
  landTitle: "Land details",
  landSubtitle: "Add your farm size and how many plots you manage.",
  farmNameLabel: "Farm name",
  areaLabel: "Total area",
  unitLabel: "Unit",
  ownershipLabel: "Ownership",
  ownershipOwn: "Own land",
  ownershipLease: "Lease land",
  plotCountLabel: "Number of plots",
  soilTitle: "Soil type",
  soilSubtitle: "Choose soil for each plot.",
  plotLabel: "Plot",
  irrigationTitle: "Irrigation",
  irrigationSubtitle: "How is water delivered to each plot?",
  waterSourceLabel: "Water source",
  historyTitle: "Farming history",
  historySubtitle: "Recent crops help us tailor recommendations.",
  previousSeasonCrop: "Previous season crop",
  seasonBeforeCrop: "Season before that",
  seasonTitle: "This season",
  seasonSubtitle: "Have you already sown anything this season?",
  alreadySownQuestion: "Have you already sown anything this season?",
  alreadySownYes: "Yes, already sown",
  alreadySownNo: "No, not yet",
  cropLabel: "Current crop",
  cropAgeLabel: "Crop age",
  cropConditionLabel: "Crop condition",
  ageUnder1Month: "Less than 1 month",
  age1To2Months: "1–2 months",
  ageOver2Months: "More than 2 months",
  conditionHealthy: "Healthy",
  conditionSomeProblems: "Some problems",
  conditionNotSure: "Not sure",
  conditionSeriousLosses: "Serious losses",
  completeTitle: "You're all set",
  completeSubtitle: "Your farm profile is ready. Prakruti will use this for weather and crop intelligence.",
  completeCta: "Go to dashboard",
  back: "Back",
  continue: "Continue",
  saving: "Saving...",
  progressLabel: "Onboarding progress",
  errorGeneric: "Something went wrong. Please try again.",
  talukPlaceholder: "Enter your taluk",
  villagePlaceholder: "Enter your village",
  hobliPlaceholder: "Enter hobli (optional)",
};

const kn: OnboardingMessages = {
  languageTitle: "ನಿಮ್ಮ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ",
  languageSubtitle: "ಪ್ರಕೃತಿ ಈ ಭಾಷೆಯನ್ನು ನಿಮ್ಮ ಕೃಷಿ ಪ್ರಯಾಣದಲ್ಲಿ ಬಳಸುತ್ತದೆ.",
  profileTitle: "ನಿಮ್ಮ ಪ್ರೊಫೈಲ್",
  profileSubtitle: "ನಿಮ್ಮ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ. ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ ಈಗಾಗಲೇ ಪರಿಶೀಲಿಸಲಾಗಿದೆ.",
  fullNameLabel: "ಪೂರ್ಣ ನಾಮ",
  phoneLabel: "ಫೋನ್ ಸಂಖ್ಯೆ",
  locationTitle: "ಫಾರ್ಮ್ ಸ್ಥಳ",
  locationSubtitle: "ಕರ್ನಾಟಕದಲ್ಲಿ ನಿಮ್ಮ ಜಿಲ್ಲೆ ಮತ್ತು ಗ್ರಾಮವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  districtLabel: "ಜಿಲ್ಲೆ",
  talukLabel: "ತಾಲೂಕು",
  hobliLabel: "ಹೋಬಳಿ (ಐಚ್ಛಿಕ)",
  villageLabel: "ಗ್ರಾಮ",
  useLocation: "ಡಿವೈಸ್ ಸ್ಥಳ ಬಳಸಿ",
  landTitle: "ಭೂಮಿ ವಿವರಗಳು",
  landSubtitle: "ನಿಮ್ಮ ಫಾರ್ಮ್ ಗಾತ್ರ ಮತ್ತು ಪ್ಲಾಟ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
  farmNameLabel: "ಫಾರ್ಮ್ ಹೆಸರು",
  areaLabel: "ಒಟ್ಟು ಪ್ರದೇಶ",
  unitLabel: "ಅಳತೆ",
  ownershipLabel: "ಭೂಮಿ ಪ್ರಕಾರ",
  ownershipOwn: "ಸ್ವಂತ ಭೂಮಿ",
  ownershipLease: "ಲೀಸ್ ಭೂಮಿ",
  plotCountLabel: "ಪ್ಲಾಟ್ ಸಂಖ್ಯೆ",
  soilTitle: "ಮಣ್ಣಿನ ಪ್ರಕಾರ",
  soilSubtitle: "ಪ್ರತಿ ಪ್ಲಾಟ್‌ಗೆ ಮಣ್ಣಿನ ಪ್ರಕಾರ ಆಯ್ಕೆಮಾಡಿ.",
  plotLabel: "ಪ್ಲಾಟ್",
  irrigationTitle: "ನೀರಾವರಿ",
  irrigationSubtitle: "ಪ್ರತಿ ಪ್ಲಾಟ್‌ಗೆ ನೀರು ಹೇಗೆ ಸಿಗುತ್ತದೆ?",
  waterSourceLabel: "ನೀರಿನ ಮೂಲ",
  historyTitle: "ಕೃಷಿ ಇತಿಹಾಸ",
  historySubtitle: "ಇತ್ತೀಚಿನ ಬೆಳೆಗಳು ನಮಗೆ ಸಲಹೆಗಳನ್ನು ಹೊಂದಿಸಲು ಸಹಾಯ ಮಾಡುತ್ತವೆ.",
  previousSeasonCrop: "ಹಿಂದಿನ ಸೀಸನ್ ಬೆಳೆ",
  seasonBeforeCrop: "ಅದಕ್ಕೂ ಮೊದಲು ಬೆಳೆ",
  seasonTitle: "ಈ ಸೀಸನ್",
  seasonSubtitle: "ಈ ಸೀಸನ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ ಬಿತ್ತನೆ ಮಾಡಿದ್ದೀರಾ?",
  alreadySownQuestion: "ಈ ಸೀಸನ್‌ನಲ್ಲಿ ಈಗಾಗಲೇ ಬಿತ್ತನೆ ಮಾಡಿದ್ದೀರಾ?",
  alreadySownYes: "ಹೌದು, ಬಿತ್ತನೆ ಮಾಡಿದ್ದೇನೆ",
  alreadySownNo: "ಇಲ್ಲ, ಇನ್ನೂ ಮಾಡಿಲ್ಲ",
  cropLabel: "ಪ್ರಸ್ತುತ ಬೆಳೆ",
  cropAgeLabel: "ಬೆಳೆ ವಯಸ್ಸು",
  cropConditionLabel: "ಬೆಳೆ ಸ್ಥಿತಿ",
  ageUnder1Month: "1 ಮಾಸದ ಕಡಿಮೆ",
  age1To2Months: "1–2 ಮಾಸ",
  ageOver2Months: "2 ಮಾಸದ ಮೇಲೆ",
  conditionHealthy: "ಆರೋಗ್ಯಕರ",
  conditionSomeProblems: "ಕೆಲವು ಸಮಸ್ಯೆಗಳು",
  conditionNotSure: "ಖಚಿತವಿಲ್ಲ",
  conditionSeriousLosses: "ಗಂಭೀರ ನಷ್ಟ",
  completeTitle: "ನೀವು ಸಿದ್ಧರಿದ್ದೀರಿ",
  completeSubtitle: "ನಿಮ್ಮ ಫಾರ್ಮ್ ಪ್ರೊಫೈಲ್ ಸಿದ್ಧವಾಗಿದೆ. ಪ್ರಕೃತಿ ಇದನ್ನು ಬಳಸಿ ಮಾರುದ್ರष्टೆ ಮತ್ತು ಬೆಳೆ ಬುದ್ಧಿಮತ್ತೆಯನ್ನು ನೀಡುತ್ತದೆ.",
  completeCta: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹೋಗಿ",
  back: "ಹಿಂದೆ",
  continue: "ಮುಂದುವರಿಸಿ",
  saving: "ಸೇವ್ ಮಾಡಲಾಗುತ್ತಿದೆ...",
  progressLabel: "ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಪ್ರಗತಿ",
  errorGeneric: "ಏನೋ ತಪ್ಪಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  talukPlaceholder: "ನಿಮ್ಮ ತಾಲೂಕನ್ನು ನಮೂದಿಸಿ",
  villagePlaceholder: "ನಿಮ್ಮ ಗ್ರಾಮವನ್ನು ನಮೂದಿಸಿ",
  hobliPlaceholder: "ಹೋಬಳಿ ನಮೂದಿಸಿ (ಐಚ್ಛಿಕ)",
};

const messages: Record<Locale, OnboardingMessages> = { en, kn };

export function onboardingT(locale: Locale): OnboardingMessages {
  return messages[locale];
}
