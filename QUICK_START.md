# 🚀 Quick Start Guide - Advanced Chatbot

## What Changed?

Your chatbot now has **AI emotions**, **learns from users**, **understands sentiment**, and **remembers context**. Everything works offline with no API calls!

---

## ⚡ Quick Test (Copy & Paste)

Open your browser console (F12) and run this:

```javascript
// Initialize
await PetAI.init("/pet_ai.json");

// Have a conversation
let res1 = await PetAI.respond("I love you so much! You're amazing!");
console.log(res1.sentiment.label); // "positive"
console.log(res1.personality.mood); // "happy"

let res2 = await PetAI.respond("You're terrible!");
console.log(res2.sentiment.label); // "negative"
console.log(res2.personality.mood); // "upset"

// See what the pet learned
console.log(PetAI.getMemory());
```

---

## 🎯 Main New Features

### 1️⃣ **Sentiment Detection**

Pet reads user emotions!

```javascript
// Pet sees positive emotion
await PetAI.respond("I love this! You're so cool!");
// → sentiment.label = "positive" 😊

// Pet sees negative emotion
await PetAI.respond("This is awful!");
// → sentiment.label = "negative" 😔
```

### 2️⃣ **Emotional Mood**

Pet's mood changes based on interactions!

```javascript
const response = await PetAI.respond("You're amazing!");
console.log(response.personality.mood); // "happy"
console.log(response.personality.energy); // increases
```

### 3️⃣ **Learning System**

Pet learns user names and preferences!

```javascript
// Say your name
await PetAI.respond("My name is Alex!");

// Check what pet learned
console.log(PetAI.getMemory());
// → "Learned user name: alex"
```

### 4️⃣ **Personality Traits**

Pet has growing personality!

```javascript
const personality = PetAI.getPersonality();
console.log(personality.traits);
// {
//   playfulness: 0.5,
//   friendliness: 0.6,
//   curiosity: 0.7,
//   loyalty: 0.8,
//   sass: 0.3
// }
```

### 5️⃣ **Feedback Loop**

User can train the pet!

```javascript
// Pet gives response
const response = await PetAI.respond("Tell me a joke");

// User feedback
PetAI.provideFeedback(true); // That was helpful!
// → Friendliness trait +0.1

PetAI.provideFeedback(false); // Not helpful
// → Friendliness trait -0.05
```

---

## 📊 New Response Data

Every response now includes more info:

```javascript
const response = await PetAI.respond("I love playing!");

// OLD data still there:
response.text; // "That sounds fun!"
response.intentId; // "play_request"
response.action; // { type: "play", ... }

// NEW data:
response.sentiment;
// { label: "positive", score: 0.85, posCount: 1, negCount: 0 }

response.confidence;
// 0.87 (how sure was the pet about this intent?)

response.personality;
// { mood: "happy", energy: 0.8, traits: {...}, learningHistory: [...] }
```

---

## 🎮 Display Pet Mood in UI

**HTML**:

```html
<div id="petMood">😊</div>
<div
  id="energyBar"
  style="width: 70%; height: 10px; background: #34d399;"
></div>
```

**JavaScript**:

```javascript
const response = await PetAI.respond(userInput);
const p = response.personality;

// Update mood emoji
const moodEmojis = { happy: "😊", upset: "😔", neutral: "😐" };
document.getElementById("petMood").textContent = moodEmojis[p.mood];

// Update energy bar
document.getElementById("energyBar").style.width = p.energy * 100 + "%";
```

---

## 📚 Conversation Memory

Pet remembers the last 50 exchanges!

```javascript
// Get memory
const memory = PetAI.getMemory(10); // Last 10 items
memory.forEach((m) => console.log(m));

// Get conversation history
const context = PetAI.getConversationContext();
console.log(`${context.turns} turns so far`);
context.history.forEach((ex) => {
  console.log(`USER: ${ex.user}`);
  console.log(`PET:  ${ex.pet}`);
});
```

---

## 🔄 Full Example: Build a Simple Chat UI

```html
<!DOCTYPE html>
<html>
  <head>
    <title>Advanced Pet Chat</title>
    <style>
      #chat {
        height: 400px;
        overflow-y: auto;
        border: 1px solid #ccc;
        padding: 10px;
      }
      .msg {
        margin: 10px 0;
        padding: 10px;
        border-radius: 5px;
      }
      .user {
        background: #e3f2fd;
        text-align: right;
      }
      .pet {
        background: #f3e5f5;
      }
      .positive {
        border-left: 4px solid #34d399;
      }
      .negative {
        border-left: 4px solid #f472b6;
      }
      #info {
        margin-top: 20px;
        padding: 10px;
        background: #fafafa;
      }
    </style>
  </head>
  <body>
    <div id="chat"></div>
    <input
      id="input"
      placeholder="Say something..."
      style="width: 100%; padding: 10px;"
    />
    <button onclick="sendMessage()">Send</button>

    <div id="info">
      <strong>Pet Mood:</strong> <span id="mood">😊</span><br />
      <strong>Friendliness:</strong> <span id="friendliness">60%</span><br />
      <strong>Energy:</strong> <span id="energy">70%</span>
    </div>

    <script src="pet_ai.js"></script>
    <script>
      let initialized = false;

      async function initPet() {
        if (!initialized) {
          await PetAI.init("/pet_ai.json");
          initialized = true;
        }
      }

      async function sendMessage() {
        const input = document.getElementById("input");
        const text = input.value.trim();
        if (!text) return;

        await initPet();

        // Add user message
        addChatMessage(text, "user");

        // Get pet response
        const response = await PetAI.respond(text);
        const sentimentClass =
          response.sentiment.label === "positive"
            ? "positive"
            : response.sentiment.label === "negative"
              ? "negative"
              : "";
        addChatMessage(response.text, "pet", sentimentClass);

        // Update personality display
        const p = response.personality;
        const moodEmoji =
          p.mood === "happy" ? "😊" : p.mood === "upset" ? "😔" : "😐";
        document.getElementById("mood").textContent = moodEmoji;
        document.getElementById("friendliness").textContent =
          Math.round(p.traits.friendliness * 100) + "%";
        document.getElementById("energy").textContent =
          Math.round(p.energy * 100) + "%";

        input.value = "";
      }

      function addChatMessage(text, sender, sentiment = "") {
        const chat = document.getElementById("chat");
        const msg = document.createElement("div");
        msg.className = `msg ${sender} ${sentiment}`;
        msg.textContent = text;
        chat.appendChild(msg);
        chat.scrollTop = chat.scrollHeight;
      }

      document.getElementById("input").addEventListener("keypress", (e) => {
        if (e.key === "Enter") sendMessage();
      });
    </script>
  </body>
</html>
```

---

## 📚 Full Documentation

- **ADVANCED_FEATURES.md** - Complete feature documentation
- **UPGRADE_SUMMARY.md** - Technical details & architecture
- **examples-advanced.js** - Code examples & test functions

---

## ✅ What to Do Now

1. **Test it** - Run the code snippets above in your browser console
2. **Read** - Check ADVANCED_FEATURES.md for full API
3. **Integrate** - Add mood display to your UI
4. **Customize** - Modify responses and entity patterns for your use case

---

## 🎯 Popular Next Steps

- [ ] Display sentiment indicators on messages
- [ ] Show personality trait progress bars
- [ ] Add "helpful/not helpful" feedback buttons
- [ ] Create a personality evolution chart
- [ ] Add a "reset personality" button for testing
- [ ] Track conversation statistics
- [ ] Export personality data as JSON

---

**Everything works offline! No internet required.** 🚀
