from fastapi import APIRouter

router = APIRouter()

HELP_CONTENT = {
    "getting_started": {
        "title": "Getting Started",
        "content": "Welcome to Prakruti — your Agricultural Decision Intelligence assistant. After logging in with your phone number, complete the onboarding to set up your farm profile. The onboarding collects your name, location, farm details, soil type, irrigation, and crop history. Once complete, your dashboard will show personalized weather, market, and crop intelligence.",
    },
    "farm_location": {
        "title": "Farm Location",
        "content": "Set your farm location during onboarding or update it later. Use the Find button to search for your village, town, or district by name. Use the Lookup button to auto-fill district and village from your PIN code. You can also use your device GPS. Accurate location enables weather forecasts, market prices, and satellite monitoring.",
    },
    "weekly_plan": {
        "title": "Weekly Plan",
        "content": "The Weekly Plan generates AI-powered farming tasks based on your crop, weather, and market conditions. Click Generate AI Plan to create a personalized task list. Tasks are specific to your farm. Check off tasks as you complete them. You can also add tasks manually.",
    },
    "season_journal": {
        "title": "Season Journal",
        "content": "Record observations about your crops throughout the season. Add notes about what you see in the field. Entries are saved with dates and associated with your current crop. Use voice input to record observations hands-free.",
    },
    "recommendations": {
        "title": "Crop Recommendations",
        "content": "Prakruti analyzes your farm profile, weather, soil, and market data to recommend the best crops. Go to Recommendations and click Generate recommendation. Each recommendation includes a score, profit estimate, weather risk, and market outlook.",
    },
    "marketplace": {
        "title": "Marketplace",
        "content": "Prakruti marketplace connects farmers and buyers for B2B crop trading. Browse listings, create your own listing to sell produce, add contact details so buyers can reach you. This is not a logistics service — it connects buyers and sellers.",
    },
    "credit": {
        "title": "Credit / Warehouse Pledge",
        "content": "Apply for working capital by pledging stored produce as collateral via e-NWR. Select pledged stock, complete KYC, submit application. Credit is provided by Partner Company. This is a credit application — the farmer applies for financing, not making a payment.",
    },
    "forward_contracts": {
        "title": "Forward Contracts",
        "content": "Forward contracts let you lock in prices for your crop before harvest. Browse available contracts or express interest. Contracts protect from price drops and ensure guaranteed buyers.",
    },
    "ankur": {
        "title": "Ankur AI Assistant",
        "content": "Ankur is Prakruti AI farming assistant. Ask questions about crops, weather, market prices, or any farming topic. Use voice input in English or Kannada. Ankur can explain any Prakruti feature.",
    },
}


@router.get("")
def get_help_content():
    return {"sections": HELP_CONTENT}


@router.get("/{topic}")
def get_help_topic(topic: str):
    section = HELP_CONTENT.get(topic)
    if not section:
        return {"error": f"Topic '{topic}' not found", "available_topics": list(HELP_CONTENT.keys())}
    return section
