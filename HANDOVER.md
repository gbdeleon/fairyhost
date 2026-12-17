# FairyHost: project handover

Prepared on 14-Dec-2026. This document is for a new Claude session picking up FairyHost. It covers what the app is, how it's built, every design decision, and the full history of requests in order.

---

## 1. What FairyHost is

FairyHost is a **soft, girly, enchanted-garden event planner**, a new branch of the owner's **Pixies** app collection (siblings: Girlhood, FairyBloom). It helps plan birthdays, anniversaries, date days, family days, game nights, girls' days out, mini reunions and any other event, from the first idea until the last guest goes home.

- **Tagline:** "Plan the magic. Celebrate the moments."
- **Personality:** a warm, encouraging fairy friend, the fairy who makes every celebration magical.
- **Master design direction:** "beautiful and whimsical on the outside, genuinely organized and practical on the inside."
- **Owner location and currency:** Dubai, UAE. The default currency is AED, and others can be chosen.

**Golden rule from the owner:** keep the existing look and features. Make visual changes as enhancements; never rebuild or redesign unless asked.

---

## 2. Files and architecture

- **`app/index.html`** is one self-contained page (HTML, CSS and JS in one file, about 1,000 lines). Pictures load from `img/` through a helper, `IMGS(name)`, which returns `'img/'+name`.
- **`app/img/`** holds:
  - `f-<fairy>.webp`: the 10 fairy portraits, cut from `reference/fairy-character-sheet.png`.
  - `m-*.webp`: art cut from `reference/fairyhost-master-mockup.png`: `m-splash` (splash screen), `m-create` (Create My Event fairy), `m-cake`, `m-hearts`, `m-balloons` and `m-castle` (event thumbnails), and `m-wand` and `m-remind` (currently unused).
  - `i_<type>.png` (event-type icons) and `s_0..3.png` (event-size icons), also from the mockup.
  - `butterfly.png`, from the Pixies home screen.
- **The standalone build** (`tools/build_standalone.py`) swaps `IMGS` for a table of built-in pictures, embeds the splash picture and the fonts, giving one offline file of about 1.5 MB.
- **`app/fonts/`** holds the three font families used by the app, so it also works offline.

### Saving data (artifact capabilities, see `tools/capabilities.json`)
- **`db` + `user`:** each person's data is private, at `data/users/<userId>/`. There is one document per event (its id) plus a `_profile` document holding stars, unlocked fairies, the chosen fairy, fairy names, the nickname, the garden, sparkle level, custom categories, Day/Night (`dn`) and currency (`cur`). Everything is also mirrored in `localStorage` (`fh-events`, `fh-profile`), so the app works with no account, for example as the standalone file.
- **`sample`:** the fairy assistant asks Claude for typed questions on the "quick" tier, with no caching. If no reply arrives within 9 seconds, she falls back to a built-in warm answer.
- **`assets`:** memory photos are uploaded to the artifact and stored as `/_blob/<id>`. In the standalone file they go into the browser's IndexedDB instead.
- **`downloads`:** backup (.json) and to-dos (.csv) downloads.
- **`desktop`:** the "Install as a desktop app" button in the Claude desktop app.

### Important technical lessons (don't undo these)
1. **No `<form>` elements.** The Claude artifact frame is sandboxed without form submission, so forms silently do nothing. The chat's Send and the password unlock are buttons plus Enter-key handlers. This was the cause of the "Send not working" bug.
2. **`[hidden]{display:none!important}`** must stay. An ID rule with `display:grid` once overrode `hidden`, leaving the splash stuck on screen with no picture, so tapping did nothing.
3. **The splash** shows once per session (`sessionStorage fh-splash`). Its picture is set in the HTML, and CSS fades it out after about 3 seconds even if the script fails.
4. **Day/Night:** the Claude viewer forces its own colour scheme, so `applyDN()` sets `color-scheme` as an inline `!important` style on `<html>` and `<body>`, and a MutationObserver re-applies it.
5. **Dates:** every date shows as **DD-Mon-YYYY** (for example 12-Dec-2026). Date fields are typed text boxes (`enhanceDates()` and `parseDate()`) that accept "11 Dec 2026", "11/12/2026" (day first), "Dec 11" or "2026-12-11", with a small grey calendar icon that opens the native picker. The hidden `type=date` input remains the source of truth for the existing handlers.
6. **Pictures cut from the mockup are low resolution.** Keep them small (thumbnails about 84 px). Large banners from them looked blurry or distorted, and the owner asked for them to be removed.

---

## 3. Design system

- **Fonts (only "Storybook"; the owner removed the other choices):** Great Vibes (script) for the logo, greetings and page titles; Fraunces with soft, wonky settings for italic headings; Quicksand for body text.
- **Colour:** each look is driven by one hue (`--h`, `--s`, `--al`) that sets the blush background, plum ink, rose accents and lines, plus gold stars (`--gold`). Light and dark versions use `light-dark()`.
- **The default look is pink.** It follows the master mockup, and Poppy's garden is pink.
- **Cards:** cream or ivory with rounded corners of 28 px, a stitched dashed inner border, soft shadows, and a small floral sprig on the top-right corner.
- **Buttons:** glossy rose gradient pills with a shine sweep on hover.
- **Checkboxes are hearts:** an outline that fills in when ticked.
- **Bullets are ♥.** Sub-items in Review and Budget are indented with heart bullets.
- **Header:** the fairy avatar on the left with a star badge; the "FairyHost" script logo with a small pink "by Pixies" after it; a bell (fairy reminders) and gear (Settings) on the right.
- **Navigation:** a bottom bar with Home, Calendar, My Plans, My Budget and Memories. On desktop (1024 px and wider) it becomes a left sidebar that adds Create, Fairies, Settings and "Ask <fairy>".
- **Glitter:** a fine gold dust texture, twinkling sparkles and fairy dust (sparkle levels: Off, Gentle, Magical). Magical also adds a cursor sparkle trail on desktop.
- **Floral gardens:** watercolour flowers drawn in code (`paint()`) in the page corners and on card corners.

### Fairies (collectible: every 15★ earns a key to unlock one; Poppy is unlocked from the start)
| Fairy | Title | Garden |
|---|---|---|
| Poppy | The Flower Fairy | Poppy (pink poppies) |
| Pearl | The Ocean Fairy | Pearl (blue hydrangeas) |
| Daisy | The Spring Fairy | Daisy (daisies and buttercups) |
| Maple | The Autumn Fairy | Maple (autumn leaves) |
| Snowbell | The Winter Fairy | Snowbell (snowdrops) |
| Stella | The Star Fairy | Stella (cosmos and stars) |
| Honey | The Sweetness Fairy | Sunny (sunflowers) |
| Willow | The Forest Fairy | Fern (ferns and wildflowers) |
| Lily | The Bloom Fairy | Rosie (roses) |
| Ivy | The Dreamer Fairy | Luna (lavender) |

- The ten floral gardens come from the owner's spec: Rosie, Sunny, Luna, Fern, Poppy, Pearl, Daisy, Maple, Snowbell and Stella. Rosie, Sunny, Luna and Fern have no character art yet, so they exist as gardens only.
- **Garden:** always follows the chosen fairy (the garden picker was removed from Settings on 16-Dec-2026).
- Fairies can be **renamed**, and the user's own **nickname** ("little host" by default) can be changed in Settings.

### Stars
- 1★ for each finished to-do (first time only), 3★ for each new event created, and 5★ for each event marked done (accomplished).
- Stars stay earned if a to-do is unticked or an event is deleted.

---

## 4. Features (current state)

- **Splash screen:** the mockup splash, shown once per session. Tap it or wait about 3 seconds.
- **Home:**
  - "Hello, little host!" with the subtitle "What magic are we planning today?" and the chosen fairy's portrait.
  - A big **Create My Event ✨** button.
  - **Dashboard:** events this month, tasks due in 2 weeks, bookings and payments pending, and spent of budget, plus six quick tiles.
  - **Upcoming Celebrations**, with a thumbnail, date, place, days-left badge and View Details.
  - **My To-Dos** and **Budget Overview** cards.
  - **A little reminder…**: the fairy portrait, a sweet encouragement, one friendly reminder taken from the user's own plans, ✨ for another, and "Ask <fairy> ›".
  - Fairy friends, with progress to the next key.
- **Create My Event (6 steps):**
  1. **Celebrate:** the fairy and a "Let's Create Some Magic!" cloud, event types with icons, and sizes (Intimate 1–10, Small 11–30, Medium 31–60, Grand 60+ guests).
  2. **Event details:** a compact two-column form (name, date, time, where, venue, theme, dress code) with Yearly and Surprise switches. Turning on Surprise adds a lock password, confirm and hint. **Save Draft** keeps a draft that the app offers to continue later.
  3. **Guests:** an expected count and a guest list.
  4. **What do you need to book & buy?:** every category is a **dropdown** ("2 of 5 selected") that opens to a heart ticklist plus "add your own". Each category has a bin to delete it (built-in ones can be brought back) and there is an **Add category** box. Suggestions depend on the event's size, type and venue (for example, Overseas adds travel).
  5. **Magic budget:** a total budget. Every picked item is **listed automatically**, grouped by category with an amount box; × leaves an item out of the budget, with a way to bring it back. **Add entry** is for extras.
  6. **Review:** every to-do with its deadline, grouped by category with indented heart bullets. Each category has ✎ **edit in place** (tick or untick, add items, and add **details** such as "Book the venue - Ritz Carlton") and a bin. Each item has × and an editable date. Creating the event saves each to-do as "Item - details".
- **Event page (Event Checklist):**
  - A **title card**: the event name in large script inside a cream dashed text box, with the type tag, date, time and place, garden flowers on its corners, and a "Days to go!" or "Accomplished" cloud beside it.
  - **Tabs:**
    - **Overview:** the checklist with a progress bar, View Full Plan, Add Task, and Mark accomplished (+5★).
    - **To-Do:** category dropdowns. Each row has only a heart, the title, the date and ×.
    - **Bookings:** status choices (to book, enquired, booked/paid, done).
    - **Budget:** totals, a breakdown by category, and **Costs by item** with estimate and paid boxes.
    - **Guests & RSVP.**
    - **Details:** edit everything, the surprise lock, plan next year's event (for yearly events), and delete.
- **Surprise lock:** a password-protected event appears as "Secret surprise" everywhere, and the fairy won't reveal it. It locks again when the user leaves the page. This is a privacy curtain, not encryption, and the password can't be recovered.
- **Calendar:** Month, List and Year views. Tap a day to select it, then "Plan on this day". Yearly events repeat. On a phone, swipe to change month. Upcoming events show with thumbnails.
- **My Plans (To-Do List):** All, Upcoming and Completed; grouped by date (Overdue, Due Soon, Later) or by event; a + button for a quick add; "Show more" for long groups.
- **My Budget:** totals across upcoming events and bars per event.
- **Memories:** a list of past events (with photo count and notes marker). Tap one to open "What made it magical?", photos (shown as tilted snapshots, with a viewer and delete), Accomplished, and Plan again. The first photo becomes the event's thumbnail.
- **Fairy assistant chat:**
  - Quick chips: pending, finished, due this week, budget, and each event.
  - Typed questions go to Claude, which answers warmly and supportively, acknowledging feelings first, with one small next step. The built-in fallback recognises stress, tiredness, sadness, thanks, hellos and excitement.
- **Bell:** fairy reminders as a pop-over.
- **Settings:**
  - Your name.
  - Look & feel: sparkle level.
  - Day & night: Day, Night or Auto.
  - Garden theme.
  - My categories: add, rename, items and delete; these appear in every new event.
  - Currency.
  - Install FairyHost: steps for desktop and phone.
  - Your data: download a backup (.json), download to-dos (.csv), copy a backup, restore from a backup, remove sample plans, and erase everything (with a confirmation).
- **Responsive:** a desktop sidebar; on phones, a full-screen chat, notch-safe spacing, larger touch targets, and a Next button that stays on screen in the wizard.

---

## 5. Conversation history (owner's requests, in order)

1. **The concept** (`reference/original-concept.txt`): create FairyHost as a new branch of Pixies with Create My Event (venue, photographer, cake, décor, giveaways, photobooth, host, hotel or overseas travel, games, food, gifts, activities, what to wear, budget, guests and theme). Big events get the full checklist; small gatherings just the basics. Add a monthly calendar, a to-do dashboard with due dates, a "yearly event?" question, and the same soft, girly fairy theme as Pixies.
2. Match the Pixies UI exactly. Add **stars**: 1 per to-do, 5 per event, and unlock a fairy every 15 stars. The whole theme changes with the chosen fairy. Add sparkles to each fairy. Add **Add Category** to book & buy, give the budget **Add entry** with dropdowns plus Add category (so only needed things show), list to-dos with deadlines per event in Review, and make the fairy an **assistant** with kind, reassuring words.
3. **Floral page theming** with 10 fairy gardens (Rosie, Sunny, Luna, Fern, Poppy, Pearl, Daisy, Maple, Snowbell, Stella): soft watercolour corners, readable content, chosen from the profile, preserving all functionality.
4. Add **Day & night** and a **Settings** page (categories, erase all data, download data, and so on).
5. Add **"Lock this event" with a password** for surprises.
6. Make it a **standalone HTML** file.
7. Make it **desktop and mobile friendly**: installable like an app, a desktop side menu, phone polish, and both files updated.
8. Add **glitter and sparkles** to the background, suggest a better font and richer appearance, and make **fairy names changeable**.
9. Add a delete icon to each category (also in Review). Remove Pixies default from gardens, so the default is Follow my fairy. Add **Memories photo uploads**. Fix the chat so it sends, and make it warm, supportive and caring.
10. Make **"little host" changeable**.
11. Make "A little reminder" give sweet encouragements and friendly reminders. Fix Send (fixed: forms were blocked). Move the name change into Settings.
12. **Follow the master mockup as the default look** (`reference/fairyhost-master-mockup.png`): splash, home, create, details, calendar, event workspace and tasks.
13. **Fonts:** keep only Storybook.
14. Fix blurry photos, bring back the **dashboard**, make Create My Event concise with no scrolling, make **categories dropdowns**, and send both the artifact and the HTML.
15. The preview wasn't working; fixed the stuck splash (the `hidden` override bug).
16. Use the **same Poppy on Home**; add **edit per category in Review**; make the reminder fairy bigger; have the **budget list the picks automatically**; **indent** Review sub-items; remove "Start today / 9 days from now" text; use **formal dates DD-Mon-YYYY**; add **"by Pixies"** under the title.
17. Use the same Poppy art in the reminder; use **heart bullets**; add **item details in Review** ("Book the venue - Ritz Carlton"); remove priority, status, estimate and actual from the checklist; make dates **typed** with no pink square; make checkboxes **hearts**.
18. **Remove the castle photo** (it looked distorted). **Memories:** show a list first, then open one to see notes and photos.
19. **Emphasise the event title**: a text box aligned with the countdown and date, with garden flowers on the side.
20. Fix **Day mode still looking dark**.
21. Keep data **in sync** between laptop and phone (the live app syncs through the Claude account; Day/Night and currency were added to the sync).
22. Export everything so it can be moved to another Claude account (this package).
23. (16-Dec-2026) **Home is now the Event overview**, following the owner's design: "Welcome to FairyHost!" with "Plan • Organize • Celebrate"; two stat cards (Upcoming events, Tasks remaining); the next event as a featured card (thumbnail, script title, Yearly tag, date and days to go, progress bar, Open Event, Mark event done +5); a To-Do List for that event with filter chips All / Pending / Completed / Overdue and round checkboxes; and a "Ready to plan something magical?" bar with Add a Task and New Event. ‹ › switches between upcoming events. The old dashboard, reminder and fairy-friends blocks were removed from Home.
24. **3★ for creating an event**, 5★ for marking it done.
25. **My Budget removed** from the menu. The wizard's separate Budget step is skipped (now 5 steps); a **Total amount** box sits below the Review checklist, and the event Overview shows the total below its checklist. The event's own Budget tab is kept.
27. **Settings simplified** into compact rows: You & your app (name, sparkles, Day/Night, currency, theme link to Fairies), Planning (My categories and Install, both fold open), Your data (summary plus Backup & restore, which folds open and holds Erase). **Garden theme removed**: the app always follows the chosen fairy's garden (`gardenId()` returns the fairy's garden; the old modes are ignored).
28. **One to-do format everywhere** (`tdRow`, `tdChips`, `tdSplit`): Home, the event's Overview checklist and My Plans all use round checkboxes, a category tag, Overdue or the date on the right, and a › arrow, with All / Pending / Completed / Overdue chips. My Plans rows also show the event name as an outlined tag.
29. My Plans rows show only the event name tag (no category). Home got back **A little reminder**, a new **Ask <fairy>** card that opens the chat, and **Your Fairy Friends** with progress to the next key, placed between the To-Do List and the "Ready to plan something magical?" bar (`homeExtras()`).
30. Home top is back to the **"Hello, <nickname>!" hero with the fairy portrait** (replaces "Welcome to FairyHost!"). The Ask card was removed from Home; Ask <fairy> stays in the sidebar card and in the reminder's link.
31. The big **Create My Event ✨** button is back under the Home hero (it earns 3★ once the event is created).
32. The "Ready to plan something magical?" bar is now one compact row (wand, text, Add a Task, a small garden flower); its New Event button was removed.
33. **Offline and fluid sizing.** Fonts now live in `app/fonts/` (Great Vibes, Quicksand and Fraunces as woff2, SIL Open Font Licence files included) and load locally first; Google Fonts is only an online extra. `tools/build_standalone.py` builds the fonts into the standalone file and drops the Google link, so `FairyHost-standalone.html` makes no network requests at all (checked with the network off). Headings, the hero, the fairy, buttons and icons use `clamp()` so they shrink smoothly with the window; the sidebar slims down between 1024 and 1279 px. The two Home stat cards became one storybook strip (`.ovsum`): stitched card, blush icon circles, italic Fraunces numbers, a dashed ♡ divider, and hints (next event and days to go; overdue and due this week).
34. **New event pictures** from the owner, as `app/img/e_<type>.webp` (256 px, cut out to transparent): cake (Birthday), bear with roses (Anniversary), heart calendar (Date Day), FAMILY heart (Family Day), finger heart (Girls' Day Out), pink handheld console (Game Night), champagne toast on a rounded pink square (Mini Reunion), heart light bulb (Other Event). `EART(type)` returns the picture; it is used in the wizard's type buttons, the Home event card and every `thumb()` (calendar, memories). The old `i_*.png` and `m-*` thumbnails remain in the folder but are no longer used for events.
35. **Fairy budget answers are per event.** `findEv(q)` picks the event whose full name, or the most words of its name, appear in the question; a budget question naming an event gets only that event (total amount, spent, estimated, left, biggest costs), and "How's my budget?" still lists all. The AI prompt has the same rule.
36. Settings is in the phone tab bar too (5 tabs: Home, Calendar, My Plans, Memories, Settings). Event icons show on their own, with no box or painted flowers behind them (Home card, calendar and memories thumbnails). The summary strip puts its label and hint beside the number. The event page shows the event's icon next to its title.
37. To-do rows everywhere read: circle · title · tag (category, or the event name in My Plans) · date with year (DD-Mon-YYYY) · ›. On phones the tag drops under the title.
38. The event To-Do tab's **Add a to-do** form folds like the My Plans groups (closed by default, Show all / Collapse; `ADDOPEN`). The Overview's Add Task button opens it and puts the cursor in the first box.
39. To-do lists use the heart checkboxes again (`ck hk`) and are indented a little. The Home fairy sits in a fixed-proportion column (`clamp(108px,17vw,210px)`, 112 px on phones), so she keeps her size relative to the greeting at every window width.
40. The Home fairy sits right beside the greeting: the hero is centred as a pair (`auto` text column + fairy column) instead of pushing the fairy to the far right.
41. The sidebar's Create My Event button was removed (the big Create My Event ✨ button on Home is the way in).
42. Calendar event rows end in a small rose ♥ instead of a dot. The "Hello" greeting has padding around it (offset by negative margins) so the Great Vibes swashes are no longer clipped by the gradient text fill.
43. **Memories has Favorites and All Memories**, each folding with Show all / Collapse (closed at first, like My Plans). The ☆ on each memory toggles `e.fav` (saved with the event, so it syncs); favorites show a gold ★ and appear in both sections.
44. (17-Dec-2026) **RSVP invitations.** The Guests tab has an "✉ RSVP invitation" button and a ✉ beside each guest. It opens the owner's template filled in (`inviteText`): the guest's first name, event title, weekday and DD-Mon-YYYY date, 12-hour time, the place (the event's location, or its venue type if no location is given; "To be confirmed" when missing, with a tip to fill them on Details). The message can be edited, copied, sent by WhatsApp, or shared (phones); the Email button was removed at the owner's request. Copying or sending marks the guest "✉ invite sent <date>" (`guest.sent`). "Everyone" leaves [Name] for the host to fill.
45. **Budget tab trimmed to real costs.** It lists only to-dos of type Booking or To buy (plus any to-do that already has an amount), each with one **Amount** box (`data-tf="amt"`, stored in `act`). `amt(t)` = paid amount, else the old estimate, so earlier data carries over; `stats().act` and `.est` both equal the items total. Summary: Budget · Items total · Left to spend / Over budget; By category shows one bar. Add a to-do's "Estimated cost" became "Amount". The fairy's budget answers say "Items total" with no estimates.
46. **Event itinerary** (new "Itinerary" tab after To-Do). Each event keeps `e.itin = [{id,time,title,note,done}]`, always sorted by time on a dashed timeline with heart ticks. Time, activity and note are edited in place; ✕ removes. The add row suggests a time 30 minutes after the last item (or the event's start). An empty itinerary offers "✨ Suggest one", a starter plan per event type (`ITIN`) timed from the event's start (6:00 PM if none). "Plan again next year" copies the itinerary with ticks cleared (and clears guests' invite-sent marks).
47. **Itinerary notes removed** (only time and activity). **Every time picker uses 30-minute steps** (`timeSel`, a select of 48 slots shown as 12-hour times; an old off-grid time stays selectable): wizard, event Details, itinerary rows and the add row. Suggested itinerary times snap to the half hour.
48. **Reminders & calendar.** Phones can't be woken by a web page, so reminders go through the phone's own calendar: an `.ics` file (`icsFile`) with each event (start/end from its time and itinerary, place, itinerary in the notes, yearly repeat, `VALARM` reminders from Settings: 1 week / 3 days / 1 day / 2 hours / 30 min, default 1 day + 2 hours) and, if on, each open to-do as an all-day item with a 9:00 AM reminder. Stable UIDs mean re-adding updates rather than duplicates in most calendars. The event Overview has a "📅 Add to calendar" chip (phone calendar file or a prefilled Google Calendar link); Settings → Reminders & calendar has "Add all events", the reminder chips, "To-do deadlines too", and optional **pop-up reminders** while the app is open (browser Notification API; events today/tomorrow, to-dos due; once per item per day, `fh-notified`). Locked surprises appear only as "Secret surprise ♡".
26. **My Plans groups collapse**: every group (By date and By event) starts collapsed with its count; "Show all" opens it, "Collapse" closes it.

---

## 6. Ideas the owner may like next
- A confetti and fairy animation when a new fairy is unlocked.
- Higher-resolution versions of the mockup art (the owner would supply them), so thumbnails and the splash can be shown larger.
- Character art for Rosie, Sunny, Luna and Fern, so they can become collectible fairies.
- A shareable countdown card for each event.

## 7. Checking changes
After any change, test the app on desktop (about 1300 px) and phone (390 px). Check the first visit and a second visit in the same session (the splash), Day/Night with the system in dark mode, and sending a chat message inside a sandboxed frame. Then run `python3 tools/build_standalone.py` and send the user both the artifact and the HTML file.
