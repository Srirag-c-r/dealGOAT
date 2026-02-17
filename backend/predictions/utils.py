
import re

BAD_WORDS = {
    # Common profanity
    "fuck", "shit", "bitch", "asshole", "bastard", "damn", "cunt", "dick", "cock", "pussy",
    
    # Toxic/Abusive
    "idiot", "stupid", "dumb", "moron", "retard", "loser", "ugly", "fat", "die", "kill", "suicide",
    "hate", "disgusting", "trash", "slut", "whore", "scum", "pig",
    
    # Disciminatory/Slurs (Generic set for example)
    "nigger", "faggot", "chink", "spic", "kike", "dyke", "tranny",
    
    # Variations
    "fxck", "sh!t", "b!tch", "a$$hole", "fuk", "sh1t"
}

def contains_profanity(text):
    """
    Check if text contains any bad words.
    Returns True if profanity is found, False otherwise.
    """
    if not text:
        return False
        
    text_lower = text.lower()
    words = re.findall(r'\b\w+\b', text_lower)
    
    for word in words:
        if word in BAD_WORDS:
            return True
            
    return False
