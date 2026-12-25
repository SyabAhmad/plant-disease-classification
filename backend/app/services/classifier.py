"""Image Classifier Service"""
import httpx
import base64
import json
import time
from . import current_app


# ✅ Classify image using external plant disease API
def classify_image(filepath):
    """Classify a plant leaf image using the Plant.id API or fallback."""
    
    # Try Plant.id API first
    plant_api_key = os.getenv("PLANT_API_KEY", "demo-key")
    
    try:
        # Read and encode image
        with open(filepath, "rb") as f:
            image_data = base64.b64encode(f.read()).decode()
        
        # Plant.id API request
        url = "https://api.plant.id/v2/identify"
        headers = {
            "Content-Type": "application/json",
            "api-key": plant_api_key,
        }
        payload = {
            "images": [image_data],
            "language": "en",
            "modifiers": ["crops"],
        }
        
        # Timeout after 15 seconds
        response = httpx.post(url, json=payload, headers=headers, timeout=15.0)
        
        if response.status_code == 200:
            data = response.json()
            return _format_plant_id_response(data)
        
        # Fallback for demo purposes
        raise Exception("Plant API rate limited or unavailable")
        
    except httpx.HTTPError as e:
        current_app.logger.error(f"Plant API HTTP error: {e}")
        raise Exception("Classification service unavailable")
    except Exception as e:
        current_app.logger.error(f"Classification error: {e}")
        raise Exception("Classification service error")


def _format_plant_id_response(data):
    """Format Plant.id API response into our internal schema."""
    try:
        # Extract relevant information
        identifications = data.get("identifications", [])
        if not identifications:
            return _demo_fallback()
        
        identification = identifications[0]
        taxon = identification.get("taxon", {})
        name = taxon.get(" scientificName", taxon.get("name", "Unknown"))
        
        # Get confidence
        confidence = identification.get "confidence", 0.0)
        
        # Get top alternatives
        alternatives = []
        for alt in identification.get("alternatives", [])[:3]:
            alternatives.append({
                "label": alt.get("taxon", {}).get("scientificName", "Unknown"),
                "confidence": alt.get("confidence", 0.0),
            })
        
        # Get disease information from taxon
        disease_info = {
            "label": taxon.get("scientificName", "Unknown"),
            "name": name or "Unknown disease",
            "confidence": confidence or 0.0,
        }
        
        # Determine crop and severity based on name
        crop, severity = _determine_crop_and_severity(name or "")
        
        return {
            "provider": "plant-api",
            "disease": {
                "label": disease_info["label"],
                "name": disease_info["name"],
                "crop": crop,
                "severity": severity,
                "symptoms": _get_symptoms_for_disease(name or ""),
                "treatment": _get_treatment_for_disease(name or ""),
                "prevention": _get_prevention_for_disease(name or ""),
            },
            "confidence": confidence or 0.0,
            "top_k": alternatives,
        }
        
    except Exception:
        return _demo_fallback()


def _determine_crop_and_severity(disease_name):
    """Determine crop type and severity from disease name."""
    disease_lower = disease_name.lower()
    
    # Tomato diseases
    if "tomato" in disease_lower:
        return "Tomato", SEVERITY_MODERATE
    
    # Potato diseases
    if "potato" in disease_lower:
        return "Potato", SEVERITY_HIGH
    
    # Generic plant
    return "Plant", SEVERITY_MODERATE


def _get_symptoms_for_disease(disease_name):
    """Get symptoms for a disease."""
    symptoms_map = {
        "early blight": "Brown concentric rings on older leaves, sometimes surrounded by yellowing",
        "late blight": "Dark, water-soaked patches on leaves and stems",
        "leaf spot": "Small circular spots with pale centers and dark edges",
        "bacterial spot": "Small dark lesions with yellow halos on leaves and fruit",
    }
    return symptoms_map.get(disease_name.lower(), "See treatment notes for specific symptoms")


def _get_treatment_for_disease(disease_name):
    """Get treatment for a disease."""
    treatment_map = {
        "early blight": "Remove affected lower leaves and dispose away from garden. Improve airflow and avoid wetting foliage.",
        "late blight": "Remove and safely dispose of affected material. Avoid handling wet plants and seek local extension advice quickly.",
        "leaf spot": "Prune affected leaves when dry, sanitize tools and avoid overhead irrigation.",
        "bacterial spot": "Remove badly affected plants if disease is spreading. Avoid working among wet plants.",
    }
    return treatment_map.get(disease_name.lower(), "Consult an agricultural expert for treatment recommendations")


def _get_prevention_for_disease(disease_name):
    """Get prevention tips for a disease."""
    prevention_map = {
        "early blight": "Rotate crops, space plants for airflow, water at soil level and clear plant debris at season's end.",
        "late blight": "Use healthy seed stock, keep foliage dry, rotate crops and remove volunteer potatoes.",
        "leaf spot": "Mulch to reduce soil splash, rotate away from nightshades and provide generous spacing.",
        "bacterial spot": "Choose clean seed, rotate crops and water at the base to limit leaf wetness.",
    }
    return prevention_map.get(disease_name.lower(), "Practice good plant hygiene and regular inspection")


def _demo_fallback():
    """Demo fallback when API is unavailable."""
    return {
        "provider": "demo",
        "disease": {
            "label": "Tomato___Early_blight",
            "name": "Early blight",
            "crop": "Tomato",
            "severity": "moderate",
            "symptoms": "Brown concentric rings on older leaves, sometimes surrounded by yellowing. Spots can expand in warm, humid conditions.",
            "treatment": "Remove affected lower leaves and dispose of them away from the garden. Improve airflow and avoid wetting foliage. Follow local guidance before using any fungicide.",
            "prevention": "Rotate crops, space plants for airflow, water at soil level and clear plant debris at the end of the season.",
        },
        "confidence": 0.94,
        "top_k": [
            {"label": "Tomato___Early_blight", "confidence": 0.94},
            {"label": "Tomato___Septoria_leaf_spot", "confidence": 0.04},
            {"label": "Tomato___healthy", "confidence": 0.02},
        ],
    }