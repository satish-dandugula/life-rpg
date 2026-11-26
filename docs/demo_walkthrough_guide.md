# Life RPG — Walkthrough Video Recording Guide & Checklist 🎬⚔️

This guide outlines the precise 90–180 second walkthrough demonstration for **Life RPG** required for final project submission.

---

## 📹 Video Specifications

- **Duration**: 90 to 180 seconds (1.5 to 3 minutes)
- **File Format**: MP4 (H.264 video codec, AAC audio)
- **Resolution**: 1080p (1920x1080) or 720p (1280x720) at 30 fps
- **Target Size**: Under 100 MB (Use HandBrake or OBS with CRF 22-24 if needed)
- **Audio**: Clear narration or high-visibility annotations explaining the actions

---

## ⏱️ Step-by-Step Recording Timeline (150 Seconds Total)

| Timestamp | Phase | Action to Perform on Screen | Voiceover / Key Talking Point |
| :--- | :--- | :--- | :--- |
| **0:00 - 0:15** | **Intro & Landing** | Show Landing Page (`/`). Point out the value proposition: converting real tasks into immediate RPG rewards. Click "Embark Now". | *"Welcome to Life RPG. Unlike generic to-do apps, Life RPG provides instant game feedback for productivity tasks with non-linear leveling, attributes, streaks, and an in-game economy."* |
| **0:15 - 0:35** | **Registration** | Fill out the Register form (`/register`) with a unique username and email. Submit the form. | *"When a new user registers, the backend securely hashes passwords with Argon2id and automatically creates a Level 1 Character and Streak tracking record in PostgreSQL/SQLite."* |
| **0:35 - 0:55** | **Dashboard & Real Data** | Land on `/dashboard`. Highlight Level 1, 0 XP, 0 Gold, initial attribute ratings (Intellect, Strength, Health, Discipline: 10), and 0-day Streak. | *"Here is the Hero Dashboard. Notice all data is live and loaded directly from the database—not localStorage or mock data. We have 4 distinct attribute virtues and a 7-day streak tracker."* |
| **0:55 - 1:15** | **Forge Quest** | Click "Forge Quest". Enter title *"Master TypeScript Generics"*, choose Category *"Coding"*, Difficulty *"Medium"*. Submit. | *"Let's forge a real quest. The backend computes authoritative rewards based on difficulty: Medium awards 100 XP, 45 Gold, and +5 Intellect."* |
| **1:15 - 1:35** | **Conquer Quest & Level Up** | Click the green "Complete" button on the quest card. Show the **Heroic Ascension Level-Up Modal** popup! | *"When we complete the quest, the backend atomically calculates rewards. Notice we leveled up to Level 2! Our XP bar updated, our Intellect rose to 15, our Gold increased by 45, and our daily streak ignited to 1 day."* |
| **1:35 - 1:55** | **Bazaar Shop & Purchase** | Navigate to `/shop` (Bazaar). Show available items with rarity tiers. Purchase an affordable potion/relic with our newly earned gold. | *"Now we visit the Guild Bazaar. We spend our 45 Gold to buy an item. The backend checks balance, performs atomic deduction, and adds the relic to our inventory."* |
| **1:55 - 2:10** | **Inventory & Chronicle** | Visit `/inventory` to show the acquired item with quantity. Visit `/history` to show the permanent audit log of the completed quest. | *"In Inventory, our new item appears immediately. In the History Chronicle, every completed quest and reward is permanently logged."* |
| **2:10 - 2:30** | **Persistence Verification** | Log out via Settings or sidebar. Refresh the browser completely. Log back in with the same user credentials. | *"To prove true database persistence: we log out, refresh the entire page, and log back in. Our character level 2, gold balance, inventory, and streak are completely preserved."* |

---

## 📋 Pre-Recording Preparation Checklist

- [ ] Backend is running (`http://localhost:8000/api/health` returns healthy).
- [ ] Frontend is running (`http://localhost:5173`).
- [ ] Browser window is set to 1080p (1920x1080) or clean full-screen view without cluttered bookmarks.
- [ ] Database is freshly migrated (`alembic upgrade head`).
- [ ] Test user credentials prepared (e.g. `valkyrie_hero`, `valkyrie@liferpg.com`, `SecureHero123!`).
- [ ] Microphone tested for clear audio levels with no background hum.

---

## 🛠️ Compression Settings (Keeping Under 100MB)

If your recording tool produces a file larger than 100MB, re-encode it using `ffmpeg`:

```bash
ffmpeg -i raw_demo.mp4 -vcodec libx264 -crf 24 -preset fast -acodec aac -b:a 128k Life-RPG-Demo-Walkthrough.mp4
```

This ensures crisp 1080p visuals while keeping a 3-minute video under 35 MB.
