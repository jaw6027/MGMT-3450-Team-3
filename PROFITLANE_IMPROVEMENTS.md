# ProfitLane Website Improvements

This report covers the landing page, sample fairness score, signup demonstration, and TikTok content tracker in the [website folder](website/). The implementation reviewed is [revision `0b3a520`](https://github.com/jaw6027/MGMT-3450-Team-3/commit/0b3a520).

## 1. Original Professor Feedback

The feedback relayed for this project recommended personally testing the website from a dispatcher's perspective and identifying where a first-time visitor might get confused or have trouble completing a task. The follow-up work focused on making the homepage's purpose clear, explaining and testing the fairness score, connecting the landing page and tracker, checking mobile usability, and showing what would happen after a demonstration signup.

## 2. Website Testing

The initial usability audit used a first-visit walkthrough, keyboard checks, and Playwright in Chromium on a local test server. It covered the homepage and navigation, fairness score inputs and output, all four tracker views, the signup preview, and layouts at desktop, tablet, and phone widths. The first-impression assessment examined the opening viewport. It was an expert review without recruited dispatcher participants.

After implementation, the browser suites exercised the updated workflows and checked existing tracker functions, including post editing, calendar navigation, filters, and backup import and export. The tracker tests used an isolated browser context with fictional sample records. [Landing tests](website/tests/landing.test.cjs) · [Tracker tests](website/tests/tracker.test.cjs) · [Standalone tests](website/tests/portable.test.cjs)

## 3. Problems Identified

| Area | Observed issue |
| --- | --- |
| Homepage | At 320 × 568 pixels, the heading wrapped and the main action fell below the first screen. The original headline depended on the paragraph beneath it to explain the product. |
| Fairness score | Editing empty miles left the previous score and fuel figures visible until recalculation. Invalid inputs could also leave old figures visible. The default result of 71/100 showed a number before explaining how to interpret the sample scale. The payment field rejected a value with cents such as $1,800.50. |
| Navigation | The landing page linked to the tracker, but the tracker had no direct route back to the homepage or score demo. Switching tracker views from deep in a page could leave the new heading offscreen. |
| Mobile tracker and score | At 375 pixels, the score was below the input controls and the post table's Edit and Delete buttons were offscreen to the right. The calendar grid also required horizontal scrolling on narrow phones. |
| Signup | A valid preview submission cleared the fields and displayed a short message. The flow ended there, leaving visitors without a demonstration of confirmation, onboarding, or the next action. |

## 4. Improvements Implemented

| Change | Benefit for dispatchers |
| --- | --- |
| Rewrote the homepage around reviewing load offers and added the three-step **How ProfitLane Works** section. The primary tracker button is paired with a direct score-demo link and an explanation of each destination. | Independent dispatchers and owner-operators can see what the tool is for and choose between a sample load review and the content workspace. |
| Made the score recalculate as users edit payment, loaded miles, empty miles to pickup, or diesel price. The demo accepts payment in cents, clears stale results when an input is invalid, and explains the dollars left per mile after estimated fuel. The original sample formula is preserved. | Users can compare offers quickly and see what the score represents before they negotiate a rate or decide whether to take a load. The calculation leaves other operating expenses for the dispatcher to account for. |
| Added tracker links back to the homepage and score demo. Switching tracker views moves keyboard focus to the new heading and brings it into view. | Users can move between the two demonstrations and see where they landed, even after scrolling deep into the tracker. |
| Added a phone-sized live score summary, numeric input hints, larger touch targets, post cards when space is tight, and a dated calendar agenda on phones. The wide desktop post library retains its table. | Users can see the score while editing and reach tracker actions without swiping across a wide table. |
| Added sample autofill, a demo confirmation, and an onboarding walkthrough with an **Explore the ProfitLane Tracker** button. | Visitors can try the whole signup journey with sample information and know what to explore when the tracker opens. |

[Landing page](website/index.html) · [Tracker](website/tracker.html) · [Responsive screenshots](website/tests/screenshots/)

## 5. Customer Workflow

1. **Visit the landing page.** Read who ProfitLane is designed for and why empty miles and fuel affect a load offer.
2. **Try a sample load.** Open the fairness score demo. Change the prefilled values or select **Try zero empty miles**, then review estimated fuel and the amount left per mile. The dispatcher decides whether to accept, counter, or pass.
3. **Try the signup demo.** Use a sample email or choose **Use sample details**. A role is optional. Completing the form clears the entries and opens the demo confirmation.
4. **Continue to demo onboarding.** The confirmation explains that a future live flow could include email verification and account setup. The walkthrough introduces Overview, Calendar, and Post Library.
5. **Explore the tracker.** Select **Explore the ProfitLane Tracker** to open the existing TikTok content workspace and browse fictional posts and performance data. A direct tracker link is also available from the homepage.

## 6. Signup Limitations

The page displays the following notice.

> This is a demonstration signup. Information entered here is not submitted, collected, or stored.

Signup entries stay in the open form until cleared. The demo sends no signup request and creates no customer account, verification email, or lead record. The tracker separately stores edits to its sample workspace in browser storage. Those edits are unrelated to signup. [Signup implementation](website/landing.js) · [Website documentation](website/README.md)

## 7. Future Development

- **Secure lead collection.** Use an HTTPS form with clear consent and server-side validation. Collect only necessary contact information and restrict access to lead records. Define retention and deletion practices before launch.
- **Customer registration.** Use a managed authentication service with email verification and account recovery. Connect completed registrations to an account-specific workspace.
- **Dispatcher validation.** Observe independent dispatchers completing the first-visit workflow on their own devices. Test score interpretation against real dispatching decisions before proposing a production scoring model.
- **Accessibility verification.** Follow up on the tracker form-border contrast noted in the initial review and test key workflows with assistive technology and additional browser engines.

## 8. Testing Results

The following checks ran against the local website in Playwright with Chromium. The signup walkthrough was also exercised at each of the three requested viewport widths.

| Test performed | Observed result |
| --- | --- |
| **Fairness score.** Edited all four inputs, entered a payment with cents, tried an invalid or blank input, reset the example, and checked the lower and upper score limits. | **Passed.** The default case showed 71/100, $406.15 estimated fuel, and $2.11 per mile after fuel. Removing 60 empty miles produced 80/100, $369.23 estimated fuel, and $2.38 per mile after fuel. The score remained within 1–100 and stale results were hidden on invalid input. |
| **Navigation.** Followed homepage anchors and links among the homepage, score demo, and tracker. Tested keyboard focus and the tracker skip link. | **Passed.** The links reached their intended destinations and the tracker skip link kept the current view. An earlier link walk checked 32 local links and anchors. |
| **Tracker.** Opened all four views, edited sample posts, checked metrics and filters, navigated the calendar, and exercised backup import, export, and reload. | **Passed.** Post changes appeared in the calendar, browser-saved edits survived reload, and backup validation and restoration worked in the test workspace. |
| **Signup and onboarding.** Tried invalid email, sample autofill, keyboard submission, restart, an unfinished form reload, and the final tracker button. | **Passed.** Invalid email kept the visitor on the form. A valid attempt cleared both fields and opened confirmation. The continuation button opened onboarding, and the final link opened the tracker directly. The test detected no signup network requests or storage. |
| **Responsive layouts.** Checked the homepage, calculator, and tracker at 375, 768, and 1440 pixels. Tested phone score updates and the post editor from both the post cards and agenda. | **Passed.** The tested pages fit without page-wide horizontal overflow. Tracker cards were displayed at phone and tablet widths, and the desktop library retained its table at 1440 pixels. |
| **Standalone tracker.** Ran the isolated single-file test and the tracker interaction suite against the standalone HTML served locally. | **Passed.** The dashboard, embedded guides, CSV download, and local editing worked in the isolated test. |

The automated checks cover the demonstration and its sample data. A live signup service, a production scoring model, and outcomes with real dispatchers remain future work.
