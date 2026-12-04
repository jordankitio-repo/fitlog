# Suggested meals: copy

Rev 1 · 2026-12-04 · Marketing. Built from `ux.md` rev 1 (§8 keys and limits, §7 screen-reader names), `spec.md` rev 1 and `team-log.md`. Every key below maps to a slot in ux.md. Character counts are for the string with placeholders filled at a typical length, and every string is under its ux.md max.

## Rules every string follows

- The feature is **Suggested meals**. No string says "meal plan", "plan" (as a noun for these), "personalized", "personalised", "custom", "prescribe" or "prescription" (AC 25).
- No em dashes. Sentence case. Plain words, about 8th grade.
- No sentence that reads the figure for the coach ("rarely", "great", "behind", "on track"). The figure is a count, nothing more (AC 8).
- No price, trial, plan tier or card anywhere (billing is off).
- No AI words ("generate", "smart", "auto", "AI"). The coach writes every suggestion (AC 24).
- Placeholders: `{name}` meal name, `{slot}` Breakfast/Lunch/Dinner/Snack, `{days}` day-type cell text, `{kcal}` number, `{n}` count, `{food}` food name, `{unit}` g/ml/serving, `{client}` client's first name, `{cap}` architect's cap number.
- `{slot}` is written as shown in the UI (capitalised) except where a key says lowercase.
- Numbers, units and macro lines (`540 kcal · 38g P · 70g C · 12g F`) are not copy. They reuse the existing formatters (ux.md §8).

## 1. Coach: Suggested meals section (ClientView)

| Key | String | Max | Notes |
|---|---|---|---|
| `coach.section.title` | Suggested meals | 16 | Fixed name [F]. Also the rail label and phone destination label. |
| `coach.section.add` | Add meal | 12 | Header action. |
| `coach.section.empty` | Meals you add show on the client's Today tab, in the slot you pick. | 80 | 67 chars. Says what happens, not why to use it. |
| `coach.section.capReached` | {cap} of {cap} suggested meals. Delete one to add another. | 70 | 52 chars at cap 30. |
| `coach.section.loadError` | Couldn't load suggested meals. | 50 | Muted, not red (ux.md §2). |
| `coach.section.retry` | Try again | 10 | Ghost button next to the load error. New key: ux.md §2 names the button but gives it no key. |
| `coach.dest.none` | None | 8 | Phone destination fact when empty. With suggestions, the fact is the bare count (`3`), not copy. |

## 2. Coach: suggestion row

| Key | String | Max | Notes |
|---|---|---|---|
| `coach.row.everyDay` | Every day | 12 | Day-type cell when no day types are picked, or all picked tags were dropped (U9). |
| `coach.row.figure` | Logged {n} of last 14 days | 26 | Founder wording [F]. Same form at every N, including 0 (team-log Q5: agree with the PM). 25 chars at n = 14. |
| `coach.row.aria` | Edit {name}. {slot}, {days}, {kcal} kcal, logged {n} of last 14 days. | 140 | ~118 chars with a 60-char name. |
| `coach.row.figureHelp` | Counts days {client} logged this meal from your suggestion. Foods added by hand don't count. | 90 | One muted line under the section header, only with at least one row (PM ruling Q15, AC 31). Also true for Repeat, which carries the link (Q18). 84 chars plus the first name, so 90 at a 6-letter name; longer names wrap, never truncate. |

The day-type cell uses the client's own day-type names (for example `Training day`) and the existing label `Other days` from `DayPlansEditor`. Neither is new copy.

## 3. Coach: "Suggest this meal" (Nutrition log slot heading)

| Key | String | Max | Notes |
|---|---|---|---|
| `coach.suggestThis` | Suggest this meal | 18 | 17 chars. Type-only control. |
| `coach.suggestThis.aria` | Suggest this {slot} as a meal | 60 | `{slot}` lowercase here: "Suggest this lunch as a meal". |

## 4. Coach: add / edit modal

| Key | String | Max | Notes |
|---|---|---|---|
| `coach.modal.titleAdd` | Add suggested meal | 24 | Also used for the pre-filled "Suggest this meal" path. |
| `coach.modal.titleEdit` | Edit suggested meal | 24 | |
| `coach.modal.name` | Name | 12 | |
| `coach.modal.namePlaceholder` | e.g. Chicken rice bowl | 30 | |
| `coach.modal.slot` | Shows under | 12 | Label for the Breakfast / Lunch / Dinner / Snack pills. Also the radiogroup's accessible name. "Slot" is our word, not the coach's. "Shows under" tells the coach where the client will see it. |
| `coach.modal.days` | Days | 12 | Also the chip group's accessible name. |
| `coach.modal.otherDays` | Other days | 12 | Reuse the existing `DayPlansEditor` string so the chips match. |
| `coach.modal.daysHelp` | None picked: shows every day. | 48 | 29 chars. |
| `coach.modal.foods` | Foods | 12 | |
| `coach.modal.searchPlaceholder` | Search foods | 24 | |
| `coach.modal.searching` | Searching… | 40 | Uses the single ellipsis character, as the client search does. |
| `coach.modal.noResults` | No foods found. Try a shorter word. | 40 | 35 chars. |
| `coach.modal.searchError` | Search isn't working. Try again. | 40 | 32 chars. |
| `coach.modal.addResult.aria` | Add {food} | 40 | Accessible name on each search result button. New key: ux.md §3 shows the `+` but gives it no name. |
| `coach.modal.amount.aria` | {food} amount in {unit} | 60 | Visually hidden label (ux.md §7). |
| `coach.modal.removeFood.aria` | Remove {food} | 40 | |
| `coach.modal.foodCap` | {cap} foods is the most one meal can hold. | 50 | 41 chars at cap 20. |
| `coach.modal.total` | Total | 8 | |
| `coach.modal.errName` | Give this meal a name. | 40 | |
| `coach.modal.errSlot` | Pick Breakfast, Lunch, Dinner or Snack. | 40 | 39 chars. |
| `coach.modal.errFoods` | Add at least one food. | 40 | |
| `coach.modal.errAmount` | Enter an amount above 0. | 40 | |
| `coach.modal.save` | Save | 10 | |
| `coach.modal.cancel` | Cancel | 10 | |
| `coach.modal.delete` | Delete | 10 | Edit mode only. |
| `coach.modal.saveError` | Couldn't save. Try again. | 40 | Fields keep their values. |
| `coach.modal.goneError` | This meal isn't available anymore. | 40 | 34 chars. New key (engineer, 2026-12-03). Save or Delete matched no row: the meal was already deleted, or the client is no longer coached by you. Shown in the save-error spot; the list re-reads behind the editor. |

### Discard dialog (`ConfirmDialog`)

`ConfirmDialog` requires a `message`, so the discard dialog needs a body line ux.md did not key.

| Key | String | Max | Notes |
|---|---|---|---|
| `coach.modal.discardTitle` | Discard changes? | 30 | |
| `coach.modal.discardBody` | Your edits to this meal won't be saved. | 60 | New key (required prop). |
| `coach.modal.discardConfirm` | Discard | 12 | |
| `coach.modal.discardCancel` | Keep editing | 14 | New key. Clearer than the default "Cancel" when the modal behind it also has a Cancel. |

### Delete dialog (`ConfirmDialog`, `danger-solid`)

| Key | String | Max | Notes |
|---|---|---|---|
| `coach.delete.title` | Delete this suggested meal? | 30 | 27 chars. |
| `coach.delete.body` | {client} won't see it anymore. Anything they already logged from it stays in their diary. | 110 | 84 chars with a 3-letter first name. True per AC 4 (`on delete set null`, team-log Q6). |
| `coach.delete.confirm` | Delete | 12 | Cancel button uses the default "Cancel". |

## 5. Client: suggestions in a Today slot (Log.jsx)

| Key | String | Max | Notes |
|---|---|---|---|
| `client.today.fromCoach` | From your coach | 24 | After the slot eyebrow. Not uppercase. |
| `client.today.fromPastCoach` | From a past coach | 24 | When the client has no active coach (U8). |
| `client.today.slot.aria` | {slot}, from your coach | 40 | Group label for the slot heading row (ux.md §7). Past-coach version below. |
| `client.today.slotPast.aria` | {slot}, from a past coach | 40 | |
| `client.today.foods.aria` | {name}, foods | 80 | Name of the disclosure button. `aria-expanded` says open or closed. |
| `client.today.log` | Log | 8 | |
| `client.today.log.aria` | Log {name} to {slot} | 80 | ux.md says 50; with a 60-char name this is 78. Asking the designer to lift it to 80 (team-log Q16). |
| `client.today.more` | {n} more | 16 | |
| `client.today.more.aria` | {n} more suggested meals for {slot} | 50 | From ux.md §7, keyed here. |
| `client.today.loggedAnnounce` | Logged {name} to {slot}. | 80 | Same length issue as `log.aria`. Live region, once per log. |
| `client.today.logError` | Something went wrong. Try again. | 40 | Existing toast string, unchanged. Listed so nobody writes a new one. |

The client never sees "Logged N of last 14 days" or any count (U10). No string in this section may mention one.

## 6. Client: Saved meals modal groups

| Key | String | Max | Notes |
|---|---|---|---|
| `client.saved.groupCoach` | From your coach | 24 | `.ds-colhead` renders it uppercase. |
| `client.saved.groupPastCoach` | From a past coach | 24 | Only when held. |
| `client.saved.groupOwn` | Your meals | 24 | Only when a coach group also shows. |

The modal title ("Saved meals"), the button label, "+ Log", "Log to:" and the own-meals empty line ("No saved meals yet. Save one from any logged meal.") are existing strings and stay as they are.

## 7. Not in v1: emails, push, tooltips, onboarding

- **Emails and push:** none. The spec cuts notifications, nudges, reports and call prep (spec §6). No "your coach suggested a meal" email.
- **Tooltips:** none in ux.md. `coach.row.figureHelp` is a visible line, not a tooltip (team-log Q15).
- **First-run:** none. The section stays out of setup steps (AC 6), so the empty one-liner is the only onboarding.

## 8. Paste block

Same strings as the tables, for `src/` (the engineer picks the file). `figureHelp` is included (Q15 settled).

```js
export const suggestedMealsCopy = {
  coach: {
    section: {
      title: 'Suggested meals',
      add: 'Add meal',
      empty: "Meals you add show on the client's Today tab, in the slot you pick.",
      capReached: (cap) => `${cap} of ${cap} suggested meals. Delete one to add another.`,
      loadError: "Couldn't load suggested meals.",
      retry: 'Try again',
    },
    dest: { none: 'None' },
    row: {
      everyDay: 'Every day',
      figure: (n) => `Logged ${n} of last 14 days`,
      aria: ({ name, slot, days, kcal, n }) =>
        `Edit ${name}. ${slot}, ${days}, ${kcal} kcal, logged ${n} of last 14 days.`,
      figureHelp: (client) =>
        `Counts days ${client} logged this meal from your suggestion. Foods added by hand don't count.`,
    },
    suggestThis: {
      label: 'Suggest this meal',
      aria: (slot) => `Suggest this ${slot.toLowerCase()} as a meal`,
    },
    modal: {
      titleAdd: 'Add suggested meal',
      titleEdit: 'Edit suggested meal',
      name: 'Name',
      namePlaceholder: 'e.g. Chicken rice bowl',
      slot: 'Shows under',
      days: 'Days',
      otherDays: 'Other days',
      daysHelp: 'None picked: shows every day.',
      foods: 'Foods',
      searchPlaceholder: 'Search foods',
      searching: 'Searching…',
      noResults: 'No foods found. Try a shorter word.',
      searchError: "Search isn't working. Try again.",
      addResultAria: (food) => `Add ${food}`,
      amountAria: (food, unit) => `${food} amount in ${unit}`,
      removeFoodAria: (food) => `Remove ${food}`,
      foodCap: (cap) => `${cap} foods is the most one meal can hold.`,
      total: 'Total',
      errName: 'Give this meal a name.',
      errSlot: 'Pick Breakfast, Lunch, Dinner or Snack.',
      errFoods: 'Add at least one food.',
      errAmount: 'Enter an amount above 0.',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      saveError: "Couldn't save. Try again.",
      goneError: "This meal isn't available anymore.",
      discardTitle: 'Discard changes?',
      discardBody: "Your edits to this meal won't be saved.",
      discardConfirm: 'Discard',
      discardCancel: 'Keep editing',
    },
    delete: {
      title: 'Delete this suggested meal?',
      body: (client) => `${client} won't see it anymore. Anything they already logged from it stays in their diary.`,
      confirm: 'Delete',
    },
  },
  client: {
    today: {
      fromCoach: 'From your coach',
      fromPastCoach: 'From a past coach',
      slotAria: (slot) => `${slot}, from your coach`,
      slotPastAria: (slot) => `${slot}, from a past coach`,
      foodsAria: (name) => `${name}, foods`,
      log: 'Log',
      logAria: (name, slot) => `Log ${name} to ${slot}`,
      more: (n) => `${n} more`,
      moreAria: (n, slot) => `${n} more suggested meals for ${slot}`,
      loggedAnnounce: (name, slot) => `Logged ${name} to ${slot}.`,
    },
    saved: {
      groupCoach: 'From your coach',
      groupPastCoach: 'From a past coach',
      groupOwn: 'Your meals',
    },
  },
}
```

## 9. Checks I ran on these strings

- Banned-word grep (meal plan, plan as a noun, personalized/personalised, custom, prescribe/prescription, AI, generate, smart): no hits.
- No em dashes in any string.
- Each string read aloud: none over 20 words, no word a coach would have to look up. "Slot" never reaches a user.
- Interpretation check: the only string next to the figure is the figure. The help line defines what counts. It does not judge the number.
