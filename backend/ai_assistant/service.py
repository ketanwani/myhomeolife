import os
from django.conf import settings


def analyze_consultation_mock(notes):
    """
    Mock AI analysis for offline development.
    Returns hardcoded responses based on simple keyword matching.
    """
    notes_lower = notes.lower()

    # Simple keyword-based mock responses
    summary = f"Patient presents with symptoms described in consultation notes. "

    key_symptoms = []
    suggested_rubrics = []
    suggested_remedies = []

    # Headache patterns
    if 'headache' in notes_lower or 'head' in notes_lower:
        key_symptoms.extend(['Headache', 'Pain in head region'])
        suggested_rubrics.extend([
            'HEAD - PAIN - general',
            'HEAD - PAIN - temples',
            'HEAD - PAIN - pressing'
        ])
        suggested_remedies.extend(['Belladonna', 'Bryonia', 'Nux Vomica'])
        summary += "Headache symptoms noted. "

    # Fever patterns
    if 'fever' in notes_lower or 'temperature' in notes_lower:
        key_symptoms.extend(['Fever', 'Elevated temperature'])
        suggested_rubrics.extend([
            'GENERALITIES - HEAT - flushes of',
            'FEVER - HEAT - body - burning'
        ])
        suggested_remedies.extend(['Aconite', 'Belladonna', 'Ferrum Phos'])
        summary += "Fever present. "

    # Cough patterns
    if 'cough' in notes_lower:
        key_symptoms.extend(['Cough', 'Respiratory symptoms'])
        suggested_rubrics.extend([
            'RESPIRATION - COUGH - dry',
            'CHEST - COUGH - night - aggravation'
        ])
        suggested_remedies.extend(['Bryonia', 'Drosera', 'Phosphorus'])
        summary += "Cough symptoms observed. "

    # Anxiety/stress patterns
    if any(word in notes_lower for word in ['anxiety', 'stress', 'worried', 'nervous']):
        key_symptoms.extend(['Anxiety', 'Mental stress'])
        suggested_rubrics.extend([
            'MIND - ANXIETY - general',
            'MIND - FEAR - general'
        ])
        suggested_remedies.extend(['Argentum Nitricum', 'Gelsemium', 'Arsenicum Album'])
        summary += "Mental symptoms of anxiety present. "

    # Digestive issues
    if any(word in notes_lower for word in ['stomach', 'digestion', 'nausea', 'vomit']):
        key_symptoms.extend(['Digestive disturbance', 'Gastric symptoms'])
        suggested_rubrics.extend([
            'STOMACH - PAIN - general',
            'STOMACH - NAUSEA'
        ])
        suggested_remedies.extend(['Nux Vomica', 'Arsenicum Album', 'Pulsatilla'])
        summary += "Digestive symptoms noted. "

    # Default response if no keywords matched
    if not key_symptoms:
        key_symptoms = ['General malaise', 'Constitutional symptoms']
        suggested_rubrics = [
            'GENERALITIES - WEAKNESS - general',
            'MIND - DULLNESS - general'
        ]
        suggested_remedies = ['Sulphur', 'Calcarea Carbonica', 'Lycopodium']
        summary = "General constitutional symptoms present. Further analysis recommended."

    # Remove duplicates
    suggested_remedies = list(set(suggested_remedies))

    return {
        'summary': summary.strip(),
        'key_symptoms': key_symptoms,
        'suggested_rubrics': suggested_rubrics,
        'suggested_remedies': suggested_remedies
    }


def analyze_consultation_openai(notes):
    """
    Real OpenAI API integration.
    Call this function when OPENAI_API_KEY is configured.
    """
    import openai

    openai.api_key = settings.OPENAI_API_KEY

    prompt = f"""You are a homeopathic medical assistant. Analyze the following consultation notes and provide:

1. A brief summary (2-3 sentences)
2. List of key symptoms
3. Suggested rubrics (homeopathic repertory references)
4. Suggested remedies

Consultation Notes:
{notes}

Respond in JSON format:
{{
    "summary": "...",
    "key_symptoms": ["...", "..."],
    "suggested_rubrics": ["...", "..."],
    "suggested_remedies": ["...", "..."]
}}
"""

    try:
        response = openai.ChatCompletion.create(
            model="gpt-4",
            messages=[
                {"role": "system", "content": "You are a homeopathic medical assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1000
        )

        import json
        result = json.loads(response.choices[0].message.content)
        return result

    except Exception as e:
        # Fallback to mock if OpenAI fails
        print(f"OpenAI API error: {e}")
        return analyze_consultation_mock(notes)


def analyze_consultation(notes):
    """
    Main function to analyze consultation notes.
    Uses OpenAI if API key is configured, otherwise uses mock.
    """
    if settings.OPENAI_API_KEY and len(settings.OPENAI_API_KEY) > 10:
        return analyze_consultation_openai(notes)
    else:
        return analyze_consultation_mock(notes)
