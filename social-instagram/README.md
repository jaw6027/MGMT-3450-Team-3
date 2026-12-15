Social media instagram files for ProfitLane (Instagram Lead)

# ProfitLane Instagram launch package

Made for dispatchers by dispatchers.

This classroom package gives Angel an Instagram launch plan and a working local content tracker. The 30-day reference plan starts **Monday, January 4, 2027** as an example. It has 13 feed posts, five Stories and 12 days for preparation, replies or review. Adjust the date to the actual launch.

| Deliverable | Open |
| --- | --- |
| Interactive overview, calendar and post tracker | [Instagram Studio](index.html) |
| Username options, bio, profile image guidance and marketing strategy | [Profile and strategy](profile-and-strategy.md) |
| All 30 calendar days with hooks, captions, hashtags and CTAs | [Content calendar CSV](content-calendar.csv) |
| First 10 scripts with individual illustrative cover photos | [Post scripts and photos](first-ten-posts.md) |
| 15 interactive Story prompts with response options and a purpose for each | [Instagram Story concepts](story-concepts.md) |

## Open the tracker

Download and extract the **whole repository**, keeping `brand/` next to `social-instagram/`. Open **social-instagram/index.html** in a modern browser with JavaScript enabled. GitHub’s source viewer displays the file as code. The HTML file in the extracted folder opens the app. The tracker uses the shared brand stylesheet and logo, with local font fallbacks.

If your browser restricts local HTML or local storage on file URLs, open a terminal at the repository root and run:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open [http://127.0.0.1:8000/social-instagram/](http://127.0.0.1:8000/social-instagram/). This server runs on the computer where you start it. No account, package installation or build step is required. Keep the same browser and address when you return to the tracker. The app stores records in that browser’s local storage. A new browser, a different address or cleared browser data gives you a fresh workspace.

## Plan and update content

1. Start on **Overview** for the status pipeline, published views and scheduled work. The starting results are fictional.
2. Open **Calendar** and choose a day. The reference activity shows the planned topic, hook, message, caption, hashtags and CTA. Workflow days are reserved for preparation or engagement. **Add post for this date** opens the editor with the date filled in.
3. Open **Posts** to search drafts and filter by status and category. Select **Edit** to change dates, notes, next steps or other details. Statuses move through **Idea → Planned → Ready → Published**. **Delete** asks for confirmation before removing a local record.
4. Use **Download plan CSV** to open the reference calendar in a spreadsheet for a planning conversation. To change the shared starter plan, edit the rows or `LAUNCH_DATE` in [calendar.js](calendar.js), then run `node social-instagram/build-calendar.cjs` from the repository root to refresh the CSV. Existing browser records keep their edits. Update their schedule in the tracker.
5. Keep the calendar and the first-ten script headers aligned if the launch dates or first-ten topics change.

## Compare competitor content

Open **Research** and select **Add competitor**. Enter a name and any observations you have. The handle, profile link, content themes, posting frequency and notes are optional. Include the observation period in the frequency field, such as “3 Reels in the past 2 weeks,” so it’s clear what you reviewed. Use **Edit** to update an observation or **Delete** to remove the record.

Choose a competitor under **Content comparison** to see their recorded themes, frequency and notes alongside ways ProfitLane can differentiate its content. Use the optional **ProfitLane content idea** field to save a specific Reel, carousel, or Story idea for that comparison.

Select **Try three fictional competitors** to practice in a separate preview. Switch between the examples to compare a lane breakdown, an appointment checklist and a broker call. You can add, edit, and delete preview records. Changes reset on reload and leave your saved research intact. The sample profiles are fictional.

Your regular research records stay in this browser’s local storage. The tracker does not retrieve Instagram data. A profile link opens only when you select it.

## Track post performance

To try engagement calculations, open **Overview** or **Posts** and select the fictional sample preview. It starts on the six example published posts, with fictional seven-day counts. Select **Edit** on a post and change a count to see the rate update before you save. Preview changes reset on reload and leave your saved posts intact. **Return to saved posts** opens your regular workspace.

Once Angel has an approved Instagram account, copy the public post URL manually and set the record to **Published**. At a consistent interval, such as seven days after posting, enter views, likes, comments and shares from the post’s Insights. Leave unknown fields blank and use 0 for a confirmed zero. Keep the observation date, saves, reach or watch time in Notes when helpful.

The per-post engagement rate is **(likes + comments + shares) ÷ views × 100**. It appears once all four counts are entered and views are greater than zero. Overall engagement pools interactions and views from published posts with a measurable rate. It is weighted by views. Published views totals include every published post with a recorded view count. Audience actions can overlap, so the rate is a ratio of interactions to views.

In **Overview**, use **Published post ranking** to compare individual posts by engagement rate. The ranking uses the displayed rate rounded to two decimal places and highlights the top post or posts tied for first. Enter all four metrics with views above zero for a published post to appear. Fictional sample posts are labeled in the ranking.

## When Angel launches

Confirm the handle and profile photo with the team. Review scripts in Angel’s voice and replace classroom cover images with approved originals where available. Check the first week’s posts on a phone, use the proposed schedule as a starting point, and review the first metrics before changing the next cycle. Replace demo records or clear the site’s data before beginning an operational tracker. Only link the public calculator or invite pilot feedback after an appropriate destination is approved and tested.

Concept posts describe ProfitLane as an assistant in development. The proposed 1–100 score is unvalidated and the dispatcher makes the final decision. The tracker uses manual data entry and has no Instagram connection or publishing controls.

## Tests

From the repository root, run `node social-instagram/tracker.test.cjs`. With Playwright and Chromium available, run `node social-instagram/browser.test.cjs` for the browser workflow. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` if you need to use a system Chromium executable.
