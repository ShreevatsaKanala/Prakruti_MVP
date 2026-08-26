"use client";

import Link from "next/link";

import { PageHeader } from "@/components/design-system/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useFarmerT } from "@/lib/i18n/use-farmer-t";

const HELP_SECTIONS = [
  {
    id: "getting-started",
    title: "Getting Started",
    icon: "🚀",
    content: [
      "Welcome to Prakruti — your Agricultural Decision Intelligence assistant.",
      "After logging in with your phone number, complete the onboarding to set up your farm profile.",
      "The onboarding collects your name, location, farm details, soil type, irrigation, and crop history.",
      "Once complete, your dashboard will show personalized weather, market, and crop intelligence.",
    ],
  },
  {
    id: "farm-profile",
    title: "Farm Profile",
    icon: "👨‍🌾",
    content: [
      "Your farm profile stores your farm name, location, area, soil type, and irrigation details.",
      "You can add multiple farms under the Digital Farm section.",
      "Keep your profile updated for accurate recommendations.",
      "Visit Profile from the sidebar or header to view and edit your information.",
    ],
  },
  {
    id: "farm-location",
    title: "Farm Location",
    icon: "📍",
    content: [
      "Set your farm location during onboarding or update it later.",
      "Use the 'Find' button to search for your village, town, or district by name.",
      "Use the 'Lookup' button to auto-fill district and village from your PIN code.",
      "You can also use your device's GPS to set precise coordinates.",
      "Accurate location enables weather forecasts, market prices, and satellite monitoring.",
    ],
  },
  {
    id: "dashboard",
    title: "Dashboard",
    icon: "📊",
    content: [
      "Your dashboard shows a complete overview of your farm intelligence.",
      "View weather forecasts, market prices, crop timeline, and farm alerts at a glance.",
      "The map shows your farm location with satellite imagery.",
      "Quick actions let you jump to recommendations, market intelligence, and more.",
    ],
  },
  {
    id: "weekly-plan",
    title: "Weekly Plan",
    icon: "📋",
    content: [
      "The Weekly Plan generates AI-powered farming tasks based on your crop, weather, and market conditions.",
      "Click 'Generate AI Plan' to create a personalized task list for the week.",
      "Tasks are specific to your farm — not generic advice.",
      "Check off tasks as you complete them. Your progress is saved automatically.",
      "You can also add tasks manually using the input field.",
    ],
  },
  {
    id: "season-journal",
    title: "Season Journal",
    icon: "📝",
    content: [
      "Record observations about your crops throughout the season.",
      "Add notes about what you see in the field — growth, pests, weather effects, or any observations.",
      "Entries are saved with dates and associated with your current crop and growth stage.",
      "Use voice input to record observations hands-free.",
      "Your journal helps track your season and improves future recommendations.",
    ],
  },
  {
    id: "recommendations",
    title: "Crop Recommendations",
    icon: "💡",
    content: [
      "Prakruti analyzes your farm profile, weather, soil, and market data to recommend the best crops.",
      "Go to Recommendations and click 'Generate recommendation' to get AI-powered crop suggestions.",
      "Each recommendation includes a score, profit estimate, weather risk, and market outlook.",
      "View detailed decision analysis, input plans, and risk assessments for each recommendation.",
      "Recommendations are updated as conditions change — regenerate anytime.",
    ],
  },
  {
    id: "marketplace",
    title: "Marketplace",
    icon: "🏪",
    content: [
      "Prakruti's marketplace connects farmers and buyers for B2B crop trading.",
      "Browse available listings from other farmers in your region.",
      "Create your own listing to sell your produce — set price, quantity, and availability.",
      "Add your contact details so buyers can reach you directly.",
      "View market prices and trends to set competitive prices.",
    ],
  },
  {
    id: "credit",
    title: "Credit / Warehouse Pledge",
    icon: "💰",
    content: [
      "Apply for working capital by pledging your stored produce as collateral.",
      "Select your pledged stock, complete KYC, and submit your application.",
      "Credit is provided by Partner Company at competitive rates.",
      "The application is evaluated and approved based on your e-NWR and crop value.",
      "Track your active credit and repay when ready.",
      "Note: This is a credit application — you are applying for financing, not making a payment.",
    ],
  },
  {
    id: "contracts",
    title: "Forward Contracts",
    icon: "📄",
    content: [
      "Forward contracts let you lock in prices for your crop before harvest.",
      "Browse available forward contracts or express interest in specific crops.",
      "Contracts protect you from price drops and ensure guaranteed buyers.",
      "View contract details, terms, and pricing in the Contracts section.",
    ],
  },
  {
    id: "profile-settings",
    title: "Profile & Settings",
    icon: "⚙️",
    content: [
      "View and update your personal information, phone number, and language preference.",
      "Switch between English and Kannada from the header language toggle.",
      "Upload your e-NWR certificate for credit applications.",
      "Log out securely from the profile page or header.",
    ],
  },
  {
    id: "ankur",
    title: "Ankur AI Assistant",
    icon: "🤖",
    content: [
      "Ankur is Prakruti's AI farming assistant — tap the floating green button to start chatting.",
      "Ask questions about your crops, weather, market prices, or any farming topic.",
      "Ankur can check weather forecasts, market prices, and your farm data to give personalized answers.",
      "Use voice input to ask questions hands-free in English or Kannada.",
      "Ankur remembers your conversation context within a session.",
      "Ankur can explain any Prakruti feature — just ask 'How do I...'",
    ],
  },
];

export default function HelpPage() {
  const t = useFarmerT();

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <PageHeader
        eyebrow="Help Center"
        title="Prakruti User Manual"
        subtitle="Learn how to use every feature in Prakruti. Tap a section below."
      />

      <div className="space-y-4">
        {HELP_SECTIONS.map((section) => (
          <Card key={section.id} className="p-5">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{section.icon}</span>
              <h2 className="text-lg font-bold text-[var(--foreground)]">{section.title}</h2>
            </div>
            <ul className="mt-3 space-y-2">
              {section.content.map((item, i) => (
                <li key={i} className="flex gap-2 text-sm text-[var(--prakruti-grey-dark)]">
                  <span className="text-[var(--prakruti-green)] shrink-0">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <Card className="p-5 text-center">
        <p className="text-sm text-[var(--prakruti-grey-dark)]">
          Still need help? Chat with{" "}
          <Link href="/chat" className="font-semibold text-[var(--prakruti-green)]">Ankur AI</Link>
          {" "}for personalized assistance.
        </p>
      </Card>
    </div>
  );
}