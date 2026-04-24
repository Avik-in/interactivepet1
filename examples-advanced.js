/**
 * PETTO Advanced Features - Usage Examples
 * Demonstrates all new capabilities
 */

// ==========================================
// EXAMPLE 1: Basic Sentiment & Emotion
// ==========================================
async function example_sentimentTracking() {
  // Initialize
  await PetAI.init("/pet_ai.json");

  // Positive message
  let res1 = await PetAI.respond("I absolutely love you! You're amazing!");
  console.log("User: I absolutely love you!");
  console.log("Pet:", res1.text);
  console.log("Sentiment:", res1.sentiment);
  // → { label: "positive", score: 0.8, ... }
  console.log("Pet mood:", res1.personality.mood);
  // → "happy"

  // Negative message
  let res2 = await PetAI.respond("You're terrible and I hate this");
  console.log("\nUser: You're terrible and I hate this");
  console.log("Pet:", res2.text);
  console.log("Sentiment:", res2.sentiment);
  // → { label: "negative", score: -0.8, ... }
  console.log("Pet mood:", res2.personality.mood);
  // → "upset"
}

// ==========================================
// EXAMPLE 2: Entity Extraction
// ==========================================
async function example_entityExtraction() {
  await PetAI.init("/pet_ai.json");

  // Message with entities
  const response = await PetAI.respond("My name is Alex and I love to dance!");
  console.log("Response:", response.text);
  console.log("Personality:", response.personality);
  console.log("Memory:", PetAI.getMemory(3));
  // Memory will contain: "Learned user name: Alex"
}

// ==========================================
// EXAMPLE 3: Personality Tracking
// ==========================================
async function example_personalityEvolution() {
  await PetAI.init("/pet_ai.json");

  console.log("=== Initial Personality ===");
  console.log(PetAI.getPersonality());
  // {
  //   traits: { playfulness: 0.5, friendliness: 0.6, ... },
  //   mood: "happy",
  //   energy: 0.7,
  //   learningHistory: []
  // }

  // Have multiple positive interactions
  for (let i = 0; i < 5; i++) {
    await PetAI.respond("You're so awesome! I love playing with you!");
  }

  console.log("\n=== After 5 Positive Interactions ===");
  const updated = PetAI.getPersonality();
  console.log("Friendliness:", updated.traits.friendliness);
  // → increased (was ~0.6, now ~0.85+)
  console.log("Mood:", updated.mood);
  // → "happy"
  console.log("Energy:", updated.energy);
  // → increased
  console.log("Learning history length:", updated.learningHistory.length);
  // → 5
}

// ==========================================
// EXAMPLE 4: Conversation Context
// ==========================================
async function example_conversationContext() {
  await PetAI.init("/pet_ai.json");

  // Have a conversation
  await PetAI.respond("Hi there!");
  await PetAI.respond("How are you?");
  await PetAI.respond("Want to play?");

  const context = PetAI.getConversationContext();
  console.log("=== Conversation Context ===");
  console.log("Total turns:", context.turns); // 3
  console.log("Last 10 exchanges:");
  context.history.forEach((ex, idx) => {
    console.log(`${idx + 1}. User: "${ex.user}"`);
    console.log(`   Pet: "${ex.pet}" [${ex.intentId}]`);
  });
}

// ==========================================
// EXAMPLE 5: Feedback Loop
// ==========================================
async function example_feedbackLoop() {
  await PetAI.init("/pet_ai.json");

  const beforeFriendliness = PetAI.getPersonality().traits.friendliness;
  console.log("Friendliness before feedback:", beforeFriendliness);

  const response = await PetAI.respond("Tell me a joke");
  console.log("Pet says:", response.text);

  // User indicates response was NOT helpful
  PetAI.provideFeedback(false);

  const afterFriendliness = PetAI.getPersonality().traits.friendliness;
  console.log("Friendliness after negative feedback:", afterFriendliness);
  // Should decrease slightly
}

// ==========================================
// EXAMPLE 6: Dynamic Responses Based on Mood
// ==========================================
async function example_moodBasedUI() {
  await PetAI.init("/pet_ai.json");

  const response = await PetAI.respond("Let's play!");
  const personality = response.personality;

  // Update UI based on mood
  const moodColors = {
    happy: "#34d399", // green
    upset: "#f472b6", // pink
    neutral: "#a78bfa", // purple
  };

  document.getElementById("petMood").style.color = moodColors[personality.mood];
  document.getElementById("moodText").textContent =
    personality.mood.toUpperCase();
  document.getElementById("energyBar").style.width =
    personality.energy * 100 + "%";

  // Show personality traits
  Object.entries(personality.traits).forEach(([trait, value]) => {
    document.getElementById(`trait-${trait}`).textContent =
      (value * 100).toFixed(0) + "%";
  });
}

// ==========================================
// EXAMPLE 7: Complete Interaction Flow
// ==========================================
async function example_completeFlow() {
  // Initialize chatbot
  await PetAI.init("/pet_ai.json");

  console.log("=== PETTO Advanced Chatbot Demo ===\n");

  // Simulate user interactions
  const interactions = [
    "Hey there! I'm Alex",
    "You're amazing!",
    "Want to play?",
    "That was fun!",
  ];

  for (const userInput of interactions) {
    const response = await PetAI.respond(userInput);

    console.log(`USER: "${userInput}"`);
    console.log(`PET:  "${response.text}"`);
    console.log(
      `SENTIMENT: ${response.sentiment.label} (${response.sentiment.score.toFixed(2)})`,
    );
    console.log(
      `MOOD: ${response.personality.mood} | ENERGY: ${response.personality.energy.toFixed(2)}`,
    );
    console.log(`CONFIDENCE: ${response.confidence.toFixed(2)}`);

    if (response.memoryUpdate) {
      console.log(`MEMORY: ${response.memoryUpdate}`);
    }
    console.log("---\n");
  }

  // Show final state
  console.log("=== Final Personality State ===");
  console.log(JSON.stringify(PetAI.getPersonality(), null, 2));

  console.log("\n=== Conversation History ===");
  const context = PetAI.getConversationContext();
  console.log(`Total turns: ${context.turns}`);
  console.log(`Last intent: ${context.lastIntent}`);
}

// ==========================================
// EXAMPLE 8: Reset & Start Fresh
// ==========================================
async function example_reset() {
  await PetAI.init("/pet_ai.json");

  console.log("Before reset:", PetAI.getPersonality().energy);

  PetAI.reset();

  console.log("After reset:", PetAI.getPersonality().energy);
  // Should be back to initial 0.7
}

// ==========================================
// ADVANCED: Custom UI Integration
// ==========================================
async function setupAdvancedUI() {
  await PetAI.init("/pet_ai.json");

  // Create personality display
  function updatePersonalityDisplay() {
    const p = PetAI.getPersonality();

    // Update mood icon
    const moodEmoji = {
      happy: "😊",
      upset: "😔",
      neutral: "😐",
    };
    document.getElementById("moodIcon").textContent = moodEmoji[p.mood];

    // Update energy bar
    const energyPercent = Math.round(p.energy * 100);
    document.getElementById("energyBar").style.width = energyPercent + "%";
    document.getElementById("energyText").textContent = energyPercent + "%";

    // Update trait indicators
    const traitsHTML = Object.entries(p.traits)
      .map(
        ([name, value]) =>
          `<div>${name}: ${"█".repeat(Math.round(value * 10))}</div>`,
      )
      .join("");
    document.getElementById("traitsPanel").innerHTML = traitsHTML;
  }

  // Setup chat handler
  document.getElementById("sendBtn").addEventListener("click", async () => {
    const input = document.getElementById("chatInput").value;
    if (!input.trim()) return;

    const response = await PetAI.respond(input);

    // Add to chat display
    addMessageToChat("user", input);
    addMessageToChat("pet", response.text, response.sentiment.label);

    // Update personality display
    updatePersonalityDisplay();

    document.getElementById("chatInput").value = "";
  });

  // Initial display
  updatePersonalityDisplay();
}

function addMessageToChat(sender, text, sentiment = null) {
  const chat = document.getElementById("chatLog");
  const msg = document.createElement("div");
  msg.className = `message ${sender}`;
  if (sentiment) {
    msg.className += ` sentiment-${sentiment}`;
  }
  msg.textContent = text;
  chat.appendChild(msg);
  chat.scrollTop = chat.scrollHeight;
}

// Export examples for testing
window.PETTOExamples = {
  sentimentTracking: example_sentimentTracking,
  entityExtraction: example_entityExtraction,
  personalityEvolution: example_personalityEvolution,
  conversationContext: example_conversationContext,
  feedbackLoop: example_feedbackLoop,
  moodBasedUI: example_moodBasedUI,
  completeFlow: example_completeFlow,
  reset: example_reset,
  setupUI: setupAdvancedUI,
};

console.log("PETTO Examples loaded. Try: await PETTOExamples.completeFlow()");
