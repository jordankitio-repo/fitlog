# Referral tracking: launch

Owner: marketing architect. Written 2026-12-03 against spec rev 2.1, `ux.md` and `copy.md`. Go-live is the founder's call. Founder decisions this plan follows: track only, promise no reward and hint at none, coaches see only their link (no count), 30 days with the most recent link winning, no codes on Gardnr's own outreach.

## Positioning, one line

Every coach on Gardnr has a personal link in Profile › Refer a coach; when another coach signs up from it, Gardnr knows who sent them.

This is a quiet feature. It gives no new reason for a coach to pick Gardnr, so it does not go on the landing page and it is not the subject of a launch push. Its job is to make the word of mouth that already happens visible to the founder.

## Landing page change

**None.** `src/pages/landingContent.js` is not touched, and the landing page renders the same with or without a code (AC 3). A "refer a coach" line on the landing page would speak to people who are not coaches on Gardnr yet, and any copy about referring would pull toward a reward we are not offering.

Separate from this feature (flagged by the PM, not changed here): the comment at `landingContent.js:33-34` says data export does not ship. Export does ship. That comment is the founder's to fix; nothing on the landing page claims export today, so there is no public claim to correct.

## Instagram (Gardnr IG)

Recommendation: **no feed post at go-live.** The Gardnr IG audience is mostly coaches who are not on Gardnr yet. A post about a referral link speaks to the handful who are, and it reads as "we want you to recruit for us" with nothing behind it. The link spreads through DMs between coaches, so that is where the effort goes (next section).

If the founder wants one public mention, the least risky shape is a single Story, not a feed post:

1. **Story, one frame (optional).** Screenshot of Profile › Refer a coach (dark theme, field showing a demo link, no real code). Text on the frame: `Know a coach who still tracks clients in a spreadsheet? Your link is in Profile › Refer a coach.` No sticker, no link sticker, no "DM me". It is only worth posting if at least three coaches are active, because otherwise it is talking to almost nobody.

2. **Hold for later: a real story from a coach.** If a referred coach signs up and both coaches are happy to be named, a short post in their own words (for example, how they know each other and what the referred coach tracks now) is worth more than any feature post. Only with written permission from both, and only about how they met, never about a reward or a number.

No post describes the link as a perk, a program or a way to earn anything (AC 5 spirit, founder Q1/Q3).

## DM angle

Two different audiences, two different rules.

**Coaches already on Gardnr** (from the Gardnr IG, signed "Jordan"). Send only to a coach who has at least one client logging, after they have been active a week or more. Never in the first message after signup. One message, no follow-up.

> Hey [name], small thing. If another coach ever asks what you use for client tracking, there's a link for that in Profile › Refer a coach. All it does is tell me who sent them. Jordan

If a coach asks "do I get anything for it?", the honest reply is: `No, it only records who sent who.` No "not yet", no "we'll see", no "maybe later". Those would be the promise the founder decided not to make.

**Coaches who are not on Gardnr yet** (cold outreach, `outreach/coach-list.csv`). Nothing changes. No referral code in Gardnr's own DMs (founder Q5), and no mention of referrals: a cold DM is about their clients, not about recruiting their friends.

## Help article

Where it lives: there is no help centre in the repo yet. Keep this text here; if a help page or FAQ entry is ever added, paste it as is. It is also the reply to send when a coach asks how the link works.

### How do I send Gardnr to another coach?

Every coach account has one personal link. You'll find it on the web app:

- **On a computer:** click your avatar in the top right, then **Refer a coach**.
- **On a phone browser:** tap **Profile**, then **Refer a coach**.

Tap **Copy** and paste the link wherever you talk to the other coach: an Instagram DM, a text, a group chat. On a phone you can also tap **Share**.

**What happens when they open it?** They see the normal Gardnr homepage. Nothing on it mentions you. If they sign up as a coach in the same browser within 30 days, Gardnr records that you sent them.

**Can I see who signed up from my link?** No. The page only shows your link.

**Does the link change?** No. It stays the same for as long as you have an account, so an old link you sent still works.

**What doesn't count?** A coach who opens the link on one device and signs up on another, signs up more than 30 days later, or opens another coach's link after yours (the latest link counts). Clients you add from your client list are not referrals: that is the normal client invite, and it works the same as before.

**I use the iPhone app.** Coach tools live on the web, so open gardnr.fit in your browser to find the link.

**What does Gardnr store?** Your link's code, and, for a coach who signs up from it, that you sent them. It never holds client or health data. Deleting either account removes it. Your own referral record is included when you download your data (Profile › Data).

Help-article audit: no "reward", "free", "earn", "invite" or "join" in referral sentences. "Client invite" appears once, on purpose, to say it is a different thing. About 7th-grade; every answer is two sentences or fewer.

## Go-live checklist (marketing items only)

- [ ] Founder approves the `privacy.referral` wording (`copy.md`), and decides on the proposed section 4 sentence and the "Last updated" date.
- [ ] Founder decides whether the optional Story runs (only with three or more active coaches).
- [ ] DMs to active coaches go out one by one, not as a broadcast, using the message above. A version that says "so I know who to thank" was dropped: "thank" reads as a reward.
