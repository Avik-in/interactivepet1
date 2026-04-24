# PETTO - Advanced Chatbot Features

Your chatbot has been upgraded with sophisticated AI capabilities. Here's what's new:

## 🧠 **1. Advanced NLP Engine**

### Entity Extraction

- **Named Entities**: Recognizes user names, objects, adjectives, and actions
- **Pattern Matching**: Extracts meaningful information from user input
- **Context Awareness**: Uses entities to personalize responses

**Example**: "Call me Alex and I love to dance" → Extracts: name="Alex", action="dance"

### Multi-Intent Detection

- Finds all potential matching intents, not just one
- Ranks intents by confidence score
- Falls back gracefully with personality influence

## 😊 **2. Emotional AI System**

### Mood Tracking

- Pet's mood adapts to user sentiment (happy, upset, etc.)
- Energy level fluctuates based on interactions
- Personality traits dynamically adjust

### Sentiment Analysis

- Analyzes user input for emotional tone
- Detects positive, negative, or neutral sentiment
- Influences pet's responses and emotional state

**Sentiment Impact**:

- **Positive input** → Increases friendliness & happiness
- **Negative input** → Decreases energy, pet gets "upset"

### Personality Traits (0-1 scale)

```javascript
{
  playfulness: 0.5,    // How likely to suggest games
  friendliness: 0.6,   // Response warmth
  curiosity: 0.7,      // Interest in learning
  loyalty: 0.8,        // Attachment to user
  sass: 0.3            // Cheeky vs serious tone
}
```

## 📚 **3. Learning & Personalization**

### Adaptive Learning

- Tracks user preferences and patterns
- Learns user names and attributes
- Improves response selection over time
- Maintains learning history with timestamps

### Response Adaptation

- Selects responses based on personality state
- Varies responses to prevent repetition
- Adjusts tone based on mood and energy

## 💬 **4. Dialogue State Management**

### Conversation Context

```javascript
PetAI.getConversationContext();
// Returns: {
//   history: [...last 10 exchanges],
//   turns: 23,
//   lastIntent: "play_request"
// }
```

### Memory Features

- Maintains last 50 turns of conversation
- Tracks intent history
- Preserves context across sessions

## 🎮 **5. New API Methods**

### Get Personality

```javascript
const personality = PetAI.getPersonality();
console.log(personality.mood); // "happy" | "upset" | "neutral"
console.log(personality.energy); // 0-1
console.log(personality.traits); // All trait values
```

### Provide Feedback

```javascript
PetAI.provideFeedback(true); // Response was helpful
PetAI.provideFeedback(false); // Response needs improvement
// Automatically adjusts friendliness trait
```

### Get Conversation Context

```javascript
const context = PetAI.getConversationContext();
// Use for analytics or advanced UI features
```

### Reset Personality

```javascript
PetAI.reset();
// Resets personality & dialogue state to defaults
```

## 📊 **Response Structure**

The enhanced `respond()` now returns:

```javascript
{
  text: "Hello there!",
  intentId: "greeting",
  action: { type: "play", ... },
  sentiment: {
    label: "positive",      // positive | neutral | negative
    score: 0.75,            // -1 to 1
    posCount: 2,
    negCount: 0
  },
  confidence: 0.85,         // Match score (0-1)
  personality: {            // Current pet state
    mood: "happy",
    energy: 0.7,
    traits: {...}
  },
  memoryUpdate: "Learned user name: Alex"
}
```

## 🔄 **Persistence**

All advanced features persist automatically:

- Personality evolution saved to localStorage
- Dialogue history retained
- User preferences remembered
- Learning history maintained

**Storage Key**: `pet_ai_db_v2_advanced`

## 💡 **Usage Examples**

### Basic Enhanced Interaction

```javascript
const response = await PetAI.respond("I love to play games!");
console.log(response.sentiment.label); // "positive"
console.log(response.personality.mood); // "happy"
```

### Track Learning

```javascript
const history = PetAI.getMemory(10);
history.forEach((mem) => console.log(mem));
```

### Dynamic UI Updates

```javascript
const personality = PetAI.getPersonality();
document.getElementById("mood").textContent = personality.mood.toUpperCase();
document.getElementById("energy").style.width = personality.energy * 100 + "%";
```

### Feedback Loop

```javascript
// User clicks "That was helpful!"
PetAI.provideFeedback(true);
// Friendliness trait increases
```

## 🚀 **Best Practices**

1. **Use sentiment analysis** for UX improvements (show different pet expressions)
2. **Track personality changes** to show character evolution
3. **Provide feedback buttons** to help the pet improve
4. **Display confidence scores** to users when relevant
5. **Monitor conversation turns** for engagement metrics

## 📝 **Notes**

- Uses JavaScript localStorage (max ~5-10MB depending on browser)
- Sentiment analysis is pattern-based, not ML-based (works offline!)
- Entity extraction recognizes common patterns; customize for your domain
- All features work in modern browsers (no API calls required)
- Backward compatible with old `pet_ai_db_v1` data

---

**Next Steps**: Customize emotion responses, add more entity patterns, or integrate with your UI to show personality changes!
