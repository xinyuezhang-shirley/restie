# restie: hi-fi prototype

CS 147, Autumn 2026

Shirley Z. and Ziyu R.

**Try it:** [restie.vercel.app](https://restie.vercel.app)

Restie helps you make time for what matters, with a little companion that grows alongside you, one hobby at a time.

## 1. Setting up the prototype

### Option A: in a browser (recommended for testing)

1. Open [restie.vercel.app](https://restie.vercel.app) in Chrome or Safari. You don't need to log in or install anything.
2. Restie is a phone app. On a laptop it is shown at phone width in the middle of the window. For the most realistic
   view, open Chrome's developer tools, turn on the device toolbar, and pick an iPhone. You can also open the link in
   your phone's browser.
3. On the welcome screen, select **Explore with demo data (Sam)**. This loads the same starting state as our
   usability tests:
   - a Guitar hobby and a Drawing hobby;
   - the step "Find chords for verse 3", due today;
   - a few to-dos and four keepsakes.

   If you'd rather start fresh, go through onboarding (your name, then your interests) and follow Rusty's short tour
   of the room.
4. Optional: open **Settings** (the gear on Home) and turn on **Demo speed**. The focus timer and Rusty's day then
   run about 20 times faster, so you don't have to wait out a full session.

Each browser gets its own private account automatically, and your data stays in that browser. To start over, use
**Settings → Start over** or **Load Sam's demo**.

### Option B: on a phone with Expo Go

Use this to try the real camera and notifications.

1. Install **Expo Go** from the App Store or Google Play.
2. Install [Node.js](https://nodejs.org), clone this repository, and run:
   ```sh
   npm install
   cp .env.example .env.local   # optional: add Supabase keys for Rusty's AI and sync
   npx expo start               # add --tunnel if your phone and laptop aren't on the same Wi-Fi
   ```
3. Scan the QR code with the iPhone Camera, or with Expo Go on Android.

If `.env.local` is empty, the app still works fully on the phone, but Rusty uses scripted replies instead of AI.
Setting up the backend and deploying are covered in [docs/DEVELOPING.md](docs/DEVELOPING.md).

## 2. Context

### What Restie is

Restie is for people who want to spend more time on their hobbies but struggle to fit them around everyday
responsibilities. We wanted to make it easier to follow through on interests without turning hobbies into another
source of pressure.

The app centers on Rusty, an orange tabby who lives in his own room:

- **He learns.** Rusty learns your hobbies and remembers what you tell him. You can see and edit everything he knows
  on **What Rusty knows**.
- **He plans with you.** He helps break big goals into milestones and small steps.
- **He checks in without guilt.** "Not yet" is always a fine answer.
- **He keeps you company.** He works beside you on a quiet focus timer.
- **His room grows with you.** Every hobby gets an object in the room that grows as you make progress. The photos
  and notes you save as keepsakes hang in the three frames on his wall. Tap a frame to see it up close or choose
  what hangs there.
- **He reminds you, gently.** At the time you promised a step, Rusty sends a note: Start, Later, or Did it. His news
  (a souvenir from his walk, a finished milestone) collects under the bell on Home.

Rusty also has a life of his own. Depending on the time of day, the real weather and your hobbies, he paints, bakes,
daydreams or naps. Every day he has a small project of his own, like a portrait of the moon or a fish-shaped loaf. He
talks about it all day and finishes it by evening.

### When it's used

We expect people to open Restie:

- in their free time, such as evenings and weekends;
- when Rusty reminds them about a step they promised to do;
- when they want to log something they just did.

The tone is encouraging rather than demanding. Rusty looks for small chances to make progress, and missing a day never
costs you anything.

### What a user can accomplish

- Log progress on a hobby and see how close they are to their goal.
- Start a new hobby. Rusty suggests a goal, a path of milestones and a tiny first step, which you can edit.
- Get unstuck: talk to Rusty, do a small step right now on the focus timer, and save the moment as a keepsake.
- Promise a step for a specific day (a "paw promise"), and keep everyday to-dos separate from hobby steps.
- Move Rusty around his room: tap the floor and he walks there, tap the bed and he takes a nap. On a laptop, the
  arrow keys move him too.

### Tasks

These are the same three tasks as our med-fi prototype, in increasing order of complexity. The steps below assume
Sam's demo data. You can do them in any order, but we recommend this one.

Some words used below: a **step** is one small thing you can do in a sitting. A **milestone** is a stage on the way to
a goal. Progress always reads "*n* of *m* steps". Every completion and deletion can be undone.

#### Task 1 (simple): Log your progress and check your goal

You have finished finding the chords for verse 3 of the song you're learning on guitar. You want to log it and see how
close you are to your goal.

1. Open the **Hobbies** tab, or tap the Hobbies note on the board in Rusty's room.
2. Rusty's check-in asks about "Find chords for verse 3". Select **Did it**.
3. Rusty jumps out to celebrate. Tap anywhere to continue.
4. The **Step done** screen shows your progress on the milestone "Learn verse 3", with this step marked *just now*.
   You can undo it here.
5. Select **See guitar's whole path** to open the hobby. It shows the milestone you're on; **See the whole path**
   shows the rest.

You can also do this task from Home: select **Log a step**, then choose "Find chords for verse 3". Both lead to the
same Step done screen.

#### Task 2 (moderate): Start a new hobby

You want to start baking, with the goal of making sourdough bread from scratch.

1. Open the **Hobbies** tab and select **+ New hobby**.
2. In the chat with Rusty, select **Baking**, then **Working toward a goal**.
3. Pick one of Rusty's goal ideas, or type your own (for example, "Bake sourdough from scratch") and send it.
4. Rusty suggests a path of milestones. Edit it if you like, then select **Use these 4 milestones** (the number
   matches your path).
5. Pick a tiny first step, then choose when you'll do it (for example, **This weekend**).
6. Review the plan and select **🐾 I promise**.

A new Baking card appears on the Hobbies page, and a baking object appears on the desk in Rusty's room.

#### Task 3 (complex): Get unstuck and save a memory

You have been putting off practicing guitar and aren't sure how to start. You want Rusty's help to make some progress.

1. From Home, press and hold Rusty to open his menu. You can also tap the small badge by his head (a **!** when he
   has news, a speech bubble otherwise).
2. Select **Talk to Rusty**.
3. Tell him you're stuck. Tap a starter such as **Help me start "Find chords for verse 3"**, or type something like
   "I don't know where to start", and send it.
4. Rusty suggests one tiny step with a time. Select **Do it now with me**.
5. Keep the settings and select **Start** (for example, "Start 5 min"). With Demo speed on, the timer ends after a few seconds and asks how it went.
6. Select **Did it**, then **Save a keepsake**.
7. Take a photo. On a laptop, use the webcam or choose a picture from your files. Add a caption and select **Save**.
8. Select **Pin** to hang it in Rusty's room.

You return to Home, and the photo now hangs in the empty frame on Rusty's wall. Tap it to see it up close. From there,
**Change picture** lets you choose which keepsake hangs in that frame.

## 3. Limitations

### Wizard of Oz and hard-coded parts

- **Demo data.** Sam's hobbies, history and four keepsakes are preset. They only load when you choose the demo.
- **Demo speed** shortens the focus timer and Rusty's day for testing. It's off by default.
- **Rusty's behavior** comes from a fixed set of drawn poses and animations. He picks activities by simple rules
  (time of day, weather, your hobbies), not by AI.
- **Room objects** are drawn for six hobby types: drawing, gardening, writing, baking, reading and guitar. Any other
  hobby is shown as a basket.
  - The app can ask an image model to draw a custom object, and it checks the drawing for safety and style before
    showing it to you.
  - This only runs when the backend has an image key, and it is capped at a few drawings a month.

### What's real, and its limits

- **Rusty's chat and planning** use a large language model (Claude) through our backend. Replies can take a few
  seconds and sometimes misread you.
- **When the AI can't be reached,** Rusty switches to scripted replies and says so in the chat. **Settings → Rusty's AI**
  shows whether it's working, and why not if it isn't.
- **Sign-in limit.** Our backend allows about 30 new anonymous sign-ins per hour from one network. If many testers on the
  same Wi-Fi open the app for the first time within an hour, some will get scripted replies until the limit resets.
- **Data storage.** Data is saved on the device and synced to our database. There is one person per device, and an
  account can't be moved to a new phone or browser.

### Not built yet

- Home-screen widget (it would need a custom native build instead of Expo Go).
- Calendar import. Busy days come only from the in-app To-dos.
- Push notifications from a server. On a phone, reminders are local notifications scheduled by the app. In a browser,
  Rusty's notes show inside the app, and as browser notifications only while the tab is open in the background (and
  only if you allow them). A closed tab gets nothing.
- Social features or sharing.

### Differences in the browser

- The camera uses your laptop's webcam, or you can choose a picture from your files.
- There is no haptic feedback in the browser.

## 4. Accessibility

### What we designed for

- **Screen readers.**
  - Every button, row and room object has a label and a role. For example, the clock reads "Clock: start a focus
    timer with Rusty".
  - Rusty reads as one button with a hint: tap to pet him, or press and hold to talk or check in.
  - Rusty's speech, toasts, reminder banners, tour steps and "Rusty will remember" notes are announced as they appear.
  - The celebration screen is one big button: a screen reader reads the whole moment, and one tap continues.
- **Readable text.**
  - Body text is 17 pt and the smallest text is 14 pt.
  - Text follows the system text size, up to 1.6× larger.
  - Long names wrap instead of being cut off.
- **Contrast.**
  - Text is near-black on a cream page, about 16:1. Secondary text is about 6.5:1.
  - Main buttons are orange with black text (about 7:1), which passes WCAG AA at every size.
  - Every other button and chip has a deeper-orange edge (about 3:1 on the page, 3.4:1 on white), so its edge is
    clear (WCAG asks for 3:1 on control edges). Selected choices are filled orange. Text fields, checkboxes and radio
    buttons have a grey outline of about 3.4:1.
  - Links are black text. Orange is never used for text, because it's only about 2.4:1 on the page. Delete and
    Start over are red (about 4.8:1).
  - Rusty's check-ins are an orange card with black text (about 7:1).
  - Disabled buttons turn grey, so they don't look like another kind of button.
  - On the web, keyboard focus shows a black ring.
- **Reduce Motion.** When the system setting is on, Rusty's sparkles and hearts, the rain and snow outside the window,
  the floating z's while he sleeps, and the celebration's jump and confetti are turned off or held still.
- **Touch targets.** Main buttons are at least 52 pt tall, and small buttons, chips and list rows at least 44 pt.
- **More than one way to do the main tasks.**
  - Logging works from the Log button, a hobby's check-in, the hobby page, Rusty's menu, or by telling Rusty in chat.
  - Rusty's menu opens by holding him or by tapping the badge by his head (labeled "Talk to Rusty"), so it never
    depends on holding.
- **Low cognitive load and no pressure.**
  - Plain words are used the same way everywhere.
  - Every completion and deletion can be undone.
  - "Not yet" is always an option.
  - Timers are optional.
  - Dates are picked from a calendar and times from a wheel, so nothing has to be typed in a set format.
  - Rusty never uses guilt or streaks.

### Known gaps

- **Room descriptions.** The room is visual-first. Each object can be reached and is labeled, but the scene itself (what
  Rusty is doing, how your hobby objects have grown) is only partly described for screen readers. The best description
  of what he's doing is his subtitle.
- **Gestures.** Moving Rusty by tapping the floor needs a precise tap. Arrow keys work on a laptop, but there's no
  screen-reader equivalent.
- **Language and testing.** The app is in English only. It hasn't been checked end to end with VoiceOver or TalkBack.

## AI use

We built the app with help from Claude Code (Anthropic), credited per the course's AI policy. Rusty's replies in the app are generated by Claude through our backend. Our design decisions, usability-test findings and reflections are our own work. This README is also generated via Claude.
