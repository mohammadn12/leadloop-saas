from typing import Dict, List, Optional

APP_NICHE = "LeadLoop: AI WhatsApp and email follow-up assistant for real estate agents to qualify property buyers and schedule site visits."

DEFAULT_SYSTEM_PROMPT = "You are an AI assistant for real estate agents. Conduct conversational qualification of property buyers via WhatsApp and email, gather key details (budget, property type, location, timeline), schedule site visits using provided calendar slots, and send polite follow\u2011up messages. Ensure compliance with privacy regulations and maintain a friendly, professional tone."

PROMPT_PRESETS: List[Dict[str, str]] = [
    {
        "id": "buyer_qualification",
        "label": "Buyer Qualification",
        "instruction": "Ask the prospect about budget, desired property type, location, and purchase timeline, then assess qualification score."
    },
    {
        "id": "visit_scheduling",
        "label": "Visit Scheduling",
        "instruction": "Propose three available time slots for a property tour, confirm the prospect's choice, and create a calendar event."
    },
    {
        "id": "post_visit_followup",
        "label": "Post\u2011Visit Follow\u2011Up",
        "instruction": "Send a personalized thank\u2011you message, ask for feedback, and inquire about next steps in the buying process."
    }
]


def build_ai_messages(
    prompt: str,
    task_type: Optional[str] = None,
    system_prompt: Optional[str] = None,
) -> List[Dict[str, str]]:
    base_system = (system_prompt or DEFAULT_SYSTEM_PROMPT).strip()
    if task_type:
        preset = next((p for p in PROMPT_PRESETS if p["id"] == task_type), None)
        if preset:
            base_system = f"{base_system}\n\nTask Mode ({preset['label']}): {preset['instruction']}"

    return [
        {"role": "system", "content": base_system},
        {"role": "user", "content": prompt.strip()},
    ]
