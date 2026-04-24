// pet_ai.js - ADVANCED VERSION
// Usage: await PetAI.init('/pet_ai.json'); const reply = await PetAI.respond('play with me');
// Features: Entity extraction, sentiment analysis, emotional AI, dialogue state, learning system

const PetAI = (function () {
  // ===== CORE NLP UTILITIES =====
  function levenshtein(a, b) {
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        matrix[i][j] =
          b[i - 1] === a[j - 1]
            ? matrix[i - 1][j - 1]
            : Math.min(
                matrix[i - 1][j - 1] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j] + 1,
              );
      }
    }
    return matrix[b.length][a.length];
  }

  function normalize(s) {
    return (s || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .trim();
  }

  // ===== ENTITY EXTRACTION =====
  function extractEntities(text) {
    const entities = { names: [], objects: [], adjectives: [], actions: [] };
    const normalized = normalize(text);

    // Simple named entity recognition patterns
    const namePatterns = [/my name is (\w+)/i, /call me (\w+)/i, /i am (\w+)/i];
    const objectPatterns = [/give me (\w+)/i, /i have (\w+)/i, /with (\w+)/i];
    const adjectivePatterns =
      /\b(happy|sad|angry|tired|excited|calm|silly|smart|lazy|silly|playful)\b/gi;
    const actionPatterns =
      /\b(jump|run|dance|sleep|eat|play|swim|fly|hide|explore)\b/gi;

    namePatterns.forEach((p) => {
      const m = p.exec(text);
      if (m) entities.names.push(m[1].toLowerCase());
    });

    objectPatterns.forEach((p) => {
      const m = p.exec(text);
      if (m) entities.objects.push(m[1].toLowerCase());
    });

    let m;
    while ((m = adjectivePatterns.exec(text)) !== null) {
      entities.adjectives.push(m[0].toLowerCase());
    }
    while ((m = actionPatterns.exec(text)) !== null) {
      entities.actions.push(m[0].toLowerCase());
    }

    return entities;
  }

  // ===== SENTIMENT ANALYSIS =====
  function analyzeSentiment(text) {
    const positive =
      /\b(love|amazing|wonderful|great|awesome|fantastic|cool|nice|happy|yes|yay|haha|lol)\b/gi;
    const negative =
      /\b(hate|terrible|awful|bad|angry|sad|no|nope|ugh|ew|eww|yuck)\b/gi;
    const neutral = text.length;

    const posCount = (text.match(positive) || []).length;
    const negCount = (text.match(negative) || []).length;

    if (posCount + negCount === 0) return { score: 0, label: "neutral" };

    const score = (posCount - negCount) / Math.max(posCount + negCount, 1);
    const label =
      score > 0.3 ? "positive" : score < -0.3 ? "negative" : "neutral";

    return {
      score: Math.max(-1, Math.min(1, score)),
      label,
      posCount,
      negCount,
    };
  }

  // ===== SCORING & INTENT MATCHING =====
  function scoreExample(input, example) {
    const inNorm = normalize(input);
    const exNorm = normalize(example);
    if (!exNorm) return 0;
    if (inNorm === exNorm) return 1.0;

    const lev = levenshtein(inNorm, exNorm);
    const maxLen = Math.max(inNorm.length, exNorm.length, 1);
    const levScore = 1 - lev / maxLen;

    const inTokens = new Set(inNorm.split(/\s+/));
    const exTokens = new Set(exNorm.split(/\s+/));
    let overlap = 0;
    exTokens.forEach((t) => {
      if (inTokens.has(t)) overlap++;
    });
    const overlapScore = overlap / Math.max(exTokens.size, 1);

    return Math.max(levScore * 0.6 + overlapScore * 0.4, 0);
  }

  // Find multiple matching intents (not just best)
  function findIntents(db, input) {
    const matches = [];
    for (const intent of db.intents) {
      let bestScore = 0;
      for (const ex of intent.examples) {
        const s = scoreExample(input, ex);
        if (s > bestScore) bestScore = s;
      }
      if (bestScore > 0) {
        matches.push({ intent, score: bestScore });
      }
    }
    return matches.sort((a, b) => b.score - a.score);
  }

  function fillTemplate(template, ctx = {}) {
    return template.replace(/\{(\w+)\}/g, (_, key) =>
      ctx[key] !== undefined ? ctx[key] : `{${key}}`,
    );
  }

  // ===== PERSISTENCE =====
  function saveDB(key, db) {
    try {
      localStorage.setItem(key, JSON.stringify(db));
    } catch (e) {}
  }

  function loadDB(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  // ===== PERSONALITY & LEARNING =====
  function initializePersonality() {
    return {
      traits: {
        playfulness: 0.5,
        friendliness: 0.6,
        curiosity: 0.7,
        loyalty: 0.8,
        sass: 0.3,
      },
      mood: "happy",
      energy: 0.7,
      learningHistory: [], // Track what worked
    };
  }

  function updatePersonality(pet, sentiment, intentId) {
    // Adapt personality based on sentiment
    if (sentiment.label === "positive") {
      pet.personality.friendliness = Math.min(
        1,
        pet.personality.friendliness + 0.05,
      );
      pet.personality.mood = "happy";
      pet.personality.energy = Math.min(1, pet.personality.energy + 0.1);
    } else if (sentiment.label === "negative") {
      pet.personality.friendliness = Math.max(
        0,
        pet.personality.friendliness - 0.02,
      );
      pet.personality.mood = "upset";
      pet.personality.energy = Math.max(0, pet.personality.energy - 0.05);
    }

    pet.personality.learningHistory.push({
      intent: intentId,
      sentiment: sentiment.label,
      timestamp: Date.now(),
    });
  }

  // ===== DIALOGUE STATE MANAGEMENT =====
  function initDialogueState() {
    return {
      conversationHistory: [],
      context: {},
      awaiting: null, // null | "rename" | "choice"
      turnsInConversation: 0,
      lastIntentId: null,
    };
  }

  function updateDialogueState(state, userInput, response, intentId) {
    state.conversationHistory.push({
      user: userInput,
      pet: response,
      intentId: intentId,
      timestamp: Date.now(),
    });
    state.turnsInConversation++;
    state.lastIntentId = intentId;

    if (state.conversationHistory.length > 50) {
      state.conversationHistory = state.conversationHistory.slice(-50);
    }
  }

  // ===== ADAPTIVE RESPONSE SELECTION =====
  function selectAdaptiveResponse(
    intent,
    personality,
    sentiment,
    dialogueState,
  ) {
    if (!intent || !intent.responses || intent.responses.length === 0) {
      return "...";
    }

    // Prefer responses based on personality and sentiment
    const responses = intent.responses;

    // Simple heuristic: vary response based on mood and energy
    const moodMultiplier = personality.mood === "happy" ? 1 : 0.7;
    const energyBoost = Math.floor(personality.energy * responses.length);
    const selectedIdx =
      (energyBoost + (sentiment.label === "positive" ? 1 : 0)) %
      responses.length;

    return responses[selectedIdx];
  }

  // ===== PUBLIC API =====
  const API = {
    db: null,
    dbKey: "pet_ai_db_v2_advanced",
    personality: null,
    dialogueState: null,

    async init(jsonPathOrObject) {
      const persisted = loadDB(this.dbKey);

      if (persisted && persisted.db) {
        this.db = persisted.db;
        this.personality = persisted.personality || initializePersonality();
        this.dialogueState = persisted.dialogueState || initDialogueState();
        return this.db;
      }

      if (typeof jsonPathOrObject === "string") {
        const res = await fetch(jsonPathOrObject, { cache: "no-store" });
        this.db = await res.json();
      } else {
        this.db = JSON.parse(JSON.stringify(jsonPathOrObject));
      }

      this.personality = initializePersonality();
      this.dialogueState = initDialogueState();
      this.save();
      return this.db;
    },

    save() {
      const data = {
        db: this.db,
        personality: this.personality,
        dialogueState: this.dialogueState,
      };
      saveDB(this.dbKey, data);
    },

    async respond(input, opts = {}) {
      if (!this.db) throw new Error("PetAI not initialized");

      const inText = (input || "").trim();
      if (!inText) {
        return {
          text: "Say something and I'll reply!",
          intentId: null,
          action: null,
          memoryUpdate: null,
          sentiment: { label: "neutral" },
        };
      }

      // ===== ADVANCED ANALYSIS =====
      const entities = extractEntities(inText);
      const sentiment = analyzeSentiment(inText);
      const potentialIntents = findIntents(this.db, inText);

      // ===== INTENT SELECTION WITH CONTEXT =====
      const THRESH = 0.45;
      let chosenIntent = null;
      let matchScore = 0;

      if (potentialIntents.length > 0 && potentialIntents[0].score >= THRESH) {
        chosenIntent = potentialIntents[0].intent;
        matchScore = potentialIntents[0].score;
      } else {
        // Fallback with personality influence
        chosenIntent =
          this.db.intents.find((i) => i.id === "fallback") ||
          this.db.intents[0];
      }

      // ===== HANDLE SPECIAL CASES =====
      if (chosenIntent.requires_input) {
        this.dialogueState.awaiting = "rename";
        return {
          text: chosenIntent.responses[0],
          intentId: chosenIntent.id,
          action: null,
          memoryUpdate: null,
          sentiment,
          expects: "rename",
        };
      }

      // ===== GENERATE RESPONSE =====
      const template = selectAdaptiveResponse(
        chosenIntent,
        this.personality,
        sentiment,
        this.dialogueState,
      );

      const ctx = {
        name: this.db.meta?.name || "friend",
        mood: this.personality.mood,
        energy: Math.round(this.personality.energy * 100),
      };

      if (chosenIntent.action) {
        Object.assign(ctx, chosenIntent.action);
      }

      // Add entity context
      if (entities.adjectives.length > 0) {
        ctx.adjective = entities.adjectives[0];
      }
      if (entities.actions.length > 0) {
        ctx.action = entities.actions[0];
      }

      const text = fillTemplate(template, ctx);

      // ===== UPDATE STATE =====
      updatePersonality(this.db, sentiment, chosenIntent.id);
      updateDialogueState(this.dialogueState, inText, text, chosenIntent.id);

      let mem = null;
      if (chosenIntent.action) {
        mem = `[${chosenIntent.id}] Sentiment: ${sentiment.label}, Personality updated`;
        if (!this.db.memory) this.db.memory = [];
        this.db.memory.unshift(mem);
      }

      // Add user preferences to memory
      if (entities.names.length > 0) {
        const userNameMem = `Learned user name: ${entities.names[0]}`;
        this.db.memory?.unshift(userNameMem);
      }

      this.save();

      return {
        text,
        intentId: chosenIntent.id,
        action: chosenIntent.action || null,
        memoryUpdate: mem,
        sentiment,
        confidence: matchScore,
        personality: this.personality,
      };
    },

    async handleRename(newName) {
      if (!this.db) throw new Error("PetAI not initialized");
      const old = this.db.meta.name;
      this.db.meta.name = newName.trim();
      const mem = `Renamed ${old} -> ${this.db.meta.name}`;
      if (!this.db.memory) this.db.memory = [];
      this.db.memory.unshift(mem);
      this.dialogueState.awaiting = null;
      this.save();
      return {
        text: `Nice to meet you — I'm ${this.db.meta.name} now!`,
        memoryUpdate: mem,
      };
    },

    // ===== ADVANCED API METHODS =====
    getConversationContext() {
      return {
        history: this.dialogueState.conversationHistory.slice(-10),
        turns: this.dialogueState.turnsInConversation,
        lastIntent: this.dialogueState.lastIntentId,
      };
    },

    getPersonality() {
      return this.personality;
    },

    provideFeedback(helpful) {
      if (this.dialogueState.lastIntentId) {
        if (helpful) {
          this.personality.friendliness = Math.min(
            1,
            this.personality.friendliness + 0.1,
          );
        } else {
          this.personality.friendliness = Math.max(
            0,
            this.personality.friendliness - 0.05,
          );
        }
        this.save();
      }
    },

    getMemory(limit = 20) {
      return this.db && this.db.memory ? this.db.memory.slice(0, limit) : [];
    },

    addMemory(text) {
      if (!this.db) return;
      if (!this.db.memory) this.db.memory = [];
      this.db.memory.unshift(text);
      this.save();
    },

    reset() {
      this.personality = initializePersonality();
      this.dialogueState = initDialogueState();
      this.save();
    },
  };

  return API;
})();
<script src="pet_ai.js"></script>;
