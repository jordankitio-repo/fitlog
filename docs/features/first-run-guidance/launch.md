# First-run guidance: launch

Owner: marketing. Nothing here goes out until the founder says this feature is live.

## Positioning (one line)

A new coach sees three steps on their first visit: add a photo, invite one client, see that client's first day. A new client gets one button: Log your first meal.

This is a small, quiet feature. It is not a headline. Its job is to stop coaches from signing up and leaving at an empty screen, so the launch is mostly the DM angle and the help article.

## Landing page (`src/pages/landingContent.js`)

No change to hero, features or trust lines. The feature does not change what Gardnr is.

Optional: one FAQ item, added after "How many clients can I coach?". Every claim in it is true once this ships (invite by email, link, client list, first log graded against targets).

```js
{
  q: 'How do I get my first client in?',
  a: 'Type their email and send the invite. They get a link, and once they join they show up in your client list. Their first log appears there too, graded against the targets you set.',
},
```

Founder's call. If it goes in, it ships in the same PR as the feature or after go-live, never before.

## Instagram (@gardnr.fit)

Match the launch grid: one green accent per post, plain voice, no hashtag wall.

1. **Single image: "Your first 5 minutes."** Screenshot of the setup card (light mode, 390px, step 1 done, step 2 open). Caption:
   > New coach on Gardnr? Your dashboard starts with three steps. Add your photo, because your client sees it when they join. Invite one client. Then wait for their first log, graded against their targets. That's the whole setup.

2. **Two-slide carousel: "What your client sees."** Slide 1: the client welcome screen ("{Coach} invited you to Gardnr") with a photo. Slide 2: the empty diary with "Log your first meal" and "{Coach} sees what you log." Caption:
   > When you invite a client, the first thing they see is your name and photo. The second is one button: Log your first meal. Under it, a line saying you'll see what they log.

   Use the seeded demo coach for screenshots, never a real coach's name or face.

3. Skip a third. Two is the honest count for a feature this size.

## DM angle (coach outreach)

Sent from the Gardnr Instagram, signed with the founder's first name. For coaches who signed up and have no client yet, or as a follow-up line for ones who said "I'll try it later":

> Hey {name}, when you open Gardnr there's a short setup at the top: add a photo, invite one client. Pick the client who's best at replying. Their first day shows on your list as soon as they log it. Want me to walk you through it on a call? {Founder first name}

For cold DMs this is not the lead. Keep leading with "see who's slipping". Use this line only once a coach has an account.

## Help article (draft for feature 4)

**Getting your first client in**

When you sign up, your dashboard shows a card called Get set up. It has three steps. You can do them in any order.

1. **Add your photo.** Your client sees your name and photo on the first screen after they accept your invite. Without a photo they see your initials. Tap Add photo to set it in your profile.
2. **Invite your first client.** Tap Invite, type their email and send. They get an email with a link. If the email doesn't arrive, copy the link under the invite box and text it to them. If the email can't be sent at all, Gardnr tells you so and shows the link to send yourself.
3. **See their first log.** Once your client joins and finishes a short setup, they land on their Today screen with a Log your first meal button. When they log, their day shows up on your client list, graded against the targets you set.

The card goes away once all three are done. If you don't want it, tap Hide. That hides it on this browser only.

Inviting a whole list, or inviting with targets already set? Use "Invite a list, or with targets" under the invite box.
