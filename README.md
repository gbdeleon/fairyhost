# FairyHost, by Pixies ✨

*Plan the magic. Celebrate the moments.*

FairyHost is a soft, fairy-themed event planner and a branch of the Pixies collection. This folder holds everything you need to keep using it, or keep building it, in another Claude account.

## What's in this folder

| Path | What it is |
|---|---|
| `app/index.html` + `app/img/` + `app/fonts/` | **The live app's source.** Publish these as an artifact in your new Claude account. `app/img/e_*.webp` are your event pictures; `app/fonts/` holds the three fonts (free to use, licences included) so the app looks right offline. |
| `FairyHost-standalone.html` | One-file offline copy with every picture and font built in. Needs no internet at all. Opens in any browser. Saves only in that browser and doesn't sync. |
| `HANDOVER.md` | **The full project brief:** every feature, every design decision, and a step-by-step history of the whole conversation. Give this to Claude first. |
| `reference/` | Your original images: the Pixies home screen, the Pixies UI screens, the fairy character sheet, the FairyHost master mockup, the original concept text and the app icon. |
| `tools/capabilities.json` | The permissions the live app needs (saving data, photos, the fairy chat, downloads, desktop install). |
| `LICENSE.txt` | All rights reserved: nobody may copy or reuse FairyHost without your permission. |
| `.gitignore` | Keeps your personal backup file and the rebuilt standalone file out of GitHub. |
| `tools/build_standalone.py` | Rebuilds `FairyHost-standalone.html` from `app/` after any change. |

## Bring FairyHost to your other Claude account

### 1. Take your data with you (do this first, in your current account)
1. Open the live FairyHost in this account.
2. Go to **Settings → Your data → Download backup (.json)** and save the file in this folder.
3. Photos you added to Memories are stored with this account and are not inside the backup. Save any you want to keep to your device first, then add them again in the new app.

### 2. In your new Claude account
1. Start a new chat and attach the whole `FairyHost` folder (or this zip).
2. Paste this message:

> Please read HANDOVER.md, then publish app/index.html and everything in app/img/ and app/fonts/ as an artifact called "FairyHost", keeping every file at the same path (index.html at the top, the pictures under img/, the fonts under fonts/). Then declare the capabilities in tools/capabilities.json on it. Don't redesign anything; this is my existing app.

3. Open the new FairyHost link, go to **Settings → Your data → Restore from backup** and choose the backup file from step 1.
4. Sign in to that same Claude account on your laptop and your phone and open the same link. Your plans will then sync between them.

### 3. To keep improving it
Tell Claude what you'd like changed, just as before. HANDOVER.md gives it the full background, so it can carry on where we left off.

## Good to know
- **The live app is the one that syncs.** Its data is saved privately to whichever Claude account opens it.
- **The standalone file never syncs.** Use backup and restore to move plans between copies.
- **The fairy chat** uses Claude for typed questions in the live app. Everywhere else, or with no internet, she answers with her built-in replies, including each event's own budget.
- **Last updated 17-Dec-2026:** RSVP invitation template (WhatsApp), budget trimmed to real costs with one Amount, event itinerary, 30-minute time pickers, and calendar reminders (Settings → Reminders & calendar). See HANDOVER.md items 44 to 48.
- **Earlier, 16-Dec-2026:** new Home event overview, sparkle rewards (3★ per new event, 5★ per event done), heart to-do lists, collapsible My Plans and Memories (with Favorites), simpler Settings, your event pictures, and full offline use. See HANDOVER.md items 23 to 43 for the details.
