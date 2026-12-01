# ProfitLane founder CRM

Made for dispatchers by dispatchers.

This prototype helps the founder build relationships with independent dispatch businesses, owner-operators and small fleets. It combines a customer-acquisition pipeline with a product-research notebook. It is not the ProfitLane load calculator or a finished dispatching product.

## Open the CRM

Download the complete repository, extract it, and double-click **crm/index.html** in a modern browser. Keep `crm/` next to `brand/`. No installation, npm, build, account, API key or server is required. JavaScript must be enabled. All application scripts and styling are local files. The shared brand's official font stacks use system fallbacks when Barlow is not installed.

For a smaller review download, extract **profitlane-crm-preview.zip** and open **ProfitLane-CRM/crm/index.html**. The ZIP includes exact, unchanged copies of the required shared brand stylesheet and default logo. Its records start from the same original seed set; it does not include anyone's browser-saved edits. The images `preview-desktop.png` and `preview-mobile.png` show the initial dashboard.

Managed work or school browsers may block local HTML files. This Cloud environment's Chromium returns `ERR_BLOCKED_BY_ADMINISTRATOR` for `file://` pages, so direct-file behavior could not be verified here. The functional checks passed through a temporary local server. No browser policy was bypassed. Test direct opening in your regular browser before relying on it for a presentation. There are no fetch calls, modules or server endpoints in the CRM itself.

## What the views do

- **Overview:** nine clickable summary cards, the next five outreach prospects and a clickable ten-stage pipeline. High priority means A+ or A. Contacted means currently in that stage; Responses includes a recorded response or a later pipeline stage. Discovery Calls counts Discovery Scheduled and Discovery Complete, rather than inventing individual call events.
- **Prospects:** searchable records, eight combinable filters, five sort orders and **Best Prospects to Contact Next**. The best-contact view includes businesses ready for outreach or due/overdue for follow-up, excludes Customer and Not Interested, and puts A+/A first, then higher internal fit. Other filters continue to apply. Clear all removes all filters and dashboard selections.
- **Follow-ups:** overdue, due today, upcoming and unscheduled groups. Dates follow your browser's local calendar. Add the last contact date, next follow-up, next action and preferred channel yourself. A date never implies a message was sent. A Customer or Not Interested record can still appear here if you intentionally leave a follow-up date.
- **Product Insights:** transparent counts of structured interview tags, plus prospects with research notes, score-concept reactions and willingness to test. No AI analysis occurs. Public marketing and relevance tags do not count as interview findings.

## The 25 original prospects

All 25 businesses and their supplied public contact information come from the project owner's research list. They are prospects, **not ProfitLane customers**. This implementation has not independently reverified their websites or contact details. Inclusion does not imply endorsement, interest, contact or an existing relationship. Verify public business contact information and relevance before outreach.

The 17 A+/A records begin at **Ready for Outreach** and the other eight at **Research**. No prior contact, response, discovery, willingness to test, pilot participation, follow-up date or interview finding is seeded. Missing information displays as **Not listed**. Unknown equipment types and contact names have not been invented. Where supplied, synonymous relevance signals are normalized to consistent filter tags; the original labels are retained in seed data.

Use the State filter's **California** option for MAB Dispatchers, TTMS Dispatch, Jibaro LLC and LNS Dispatch Services. TTMS has the **Local Pilot Prospect · Potential only** badge. This identifies possible research value, not an existing relationship or meeting.

## Add, view, edit or delete

1. Select **Add prospect**. Only a company name is required; leave unknown contact details blank. Use public business information only.
2. Select a company name to open its record. Website and research links open a new tab. Email and phone links open your device's usual app; the CRM does not send anything. Umair's supplied phone is labeled as a public WhatsApp contact.
3. Select **Edit prospect** to change business details, signals, scores, priority, stage, follow-up plan, outreach support, notes or discovery information.
4. Select **Save prospect locally**. Changes appear immediately and are stored in this browser when storage is available. Cancel or Escape asks before discarding an edit.
5. **Delete prospect** asks for confirmation and deletes its local notes too. There is no undo; export a backup first.

## Fit Score and priority

**ProfitLane Internal Lead-Fit Score** is an internal 0–100 outreach assessment. It is not an objective business rating, a purchase prediction or the proposed 1–100 load score. The transparent checklist awards:

| Evidence | Points |
| --- | ---: |
| Strong independent-dispatcher fit | 25 |
| Serves owner-operators and/or small fleets | 20 |
| Public emphasis on rate negotiation | 15 |
| Deadhead, lanes, RPM, cost-per-mile or load profitability | 15 |
| Route planning, timing, fuel or operating costs | 10 |
| Human-in-control / no-forced-dispatch philosophy | 5 |
| Accessible public business email or phone | 5 |
| Documented strategic advantage | 5 |

Each criterion counts once. Missing evidence earns no points. Seed criteria use only the supplied descriptions. Serving owner-operators/independent truckers supports the independent-dispatcher-fit assessment; this does not assert that the business is a solo independent dispatcher. All supplied seed businesses are classified as Dispatch Company; change the type if research establishes a more precise category. California proximity supports a documented strategic reason in the four California records.

The first 11 scores (98 through 88) are preserved as **supplied assessments**, even when they differ from the checklist total. The remaining 14 are calculated from documented seed criteria. Open a record's scoring evidence to see which criteria earned points. Edit the checklist as you learn more, or enter an optional whole-number manual score and a reason. Clear the manual score to return to the checklist total. Changing relevance tags does not silently change scoring evidence.

Categories: **90–100 Exceptional Fit; 80–89 Strong Fit; 70–79 Good Fit; 60–69 Moderate Fit; below 60 Lower Priority.**

Priority is separate: **A+** highest priority / best early opportunity; **A** strong prospect; **B+** above-average; **B** worth pursuing; **C** lower priority. Neither score nor priority changes the pipeline automatically.

## Pipeline and customer acquisition

Research → Ready for Outreach → Contacted → Responded → Discovery Scheduled → Discovery Complete → Pilot Candidate → Pilot Active → Customer. **Not Interested** is a separate outcome.

Choose a stage in the edit form when actual activity supports it. The prototype permits moving in either direction and has no automatic stage transitions. Response Status, Pilot Interest and Last Contact are separate fields; update them to reflect reality. It does not create a call log or synchronize those fields automatically. A candidate is not an active pilot. No emails, texts, notifications, social posts or calendar invitations are sent.

## Product research

Open a prospect → **Edit prospect** → **Product research / discovery**. Record negotiation challenges, how loads are evaluated, deadhead, fuel, timing, existing tools, information gaps, missing factors, reactions to ProfitLane and its score concept, pilot feedback, feature requests, concerns and interview notes. Pilot Interest records whether they would test; it starts at Unknown.

For Product Insights, add **semicolon-separated tags** to the five structured fields: negotiation problems, requested features, load-evaluation factors, objections and feedback themes. For example, an actual interview might justify `Fuel; Wait time`. Examples in empty fields are prompts only. Counts trim spaces, ignore case, and count each prospect once per tag. Wording is otherwise literal: `Fuel` and `Fuel cost` remain separate tags. Click a company under a counted theme to read its supporting notes. Free-text interviews are not automatically analyzed or converted into tags.

Use the outreach prompts as suggestions, not personalized claims. ProfitLane is seeking dispatcher feedback on a proposed decision-support concept using deadhead, rate, fuel, weight-related factors and time. Keep the dispatcher in control. Do not promise guaranteed rates, profit, fair pay or a finished product.

## Storage, backups and reset

The CRM uses the browser's **localStorage** under `profitlane-founder-crm-v1`. Saved edits normally survive refresh and reopening at the same origin/file location in the same browser profile. There is no backend, database server, account or cloud synchronization. Local-file storage behavior varies across browsers. Moving/renaming the downloaded folder, changing browser/profile or using another host/port can expose a different storage area. Private browsing and clearing browser data can erase records. Other users of your browser profile may be able to see notes; do not enter private personal information or secrets.

**Export backup** downloads a JSON copy of the current records and notes. Keep it secure. This version does not provide automatic backup import or cross-device restoration; the JSON is an archive that can be used for a separate restoration task. Export before moving files, clearing data or resetting. If storage is blocked, full or unreadable, the CRM displays a warning and distinguishes session-only edits from saved data. It does not silently overwrite unreadable existing data. If another tab changes saved records, refresh after preserving work to avoid overwriting it.

**Reset Demo Data** asks for confirmation and replaces all local prospects and interview notes with the original 25 records. It is not a merge. Canceled reset leaves records untouched. Reset does not change source files or any other ProfitLane tool's browser storage.

## Files and validation

- `index.html`: interface and links to the shared brand assets.
- `crm.css`: responsive CRM styles derived from shared brand variables.
- `seed-data.js`: supplied business records and initial scoring evidence.
- `crm.js`: filtering, scoring, forms, insights and local storage.
- `README.md`: this guide, expanded from the original folder placeholder. Its original description is retained below.
- `test-crm.cjs`: optional developer browser checks, using an existing Playwright/Chromium installation. No test dependency is needed to use the CRM. From the repository root, run `node crm/test-crm.cjs` in a suitable developer environment. Tests use isolated browser profiles and fictional test edits; they do not alter the supplied seed data or your browser's CRM records.
- `TEST-RESULTS.md`: actual validation and limitations.
- `preview-desktop.png`, `preview-mobile.png`: initial dashboard screenshots.
- `build-preview.py`: optional Python standard-library ZIP packager. Run `python3 crm/build-preview.py` from the repository root to refresh the review download. Python is not needed to use the CRM.
- `profitlane-crm-preview.zip`: review package with the CRM and exact required brand assets.

Only `crm/` was changed. Shared brand files were read, not modified. Saving this prototype to GitHub does not deploy it or synchronize browser-stored records.

Original folder description: CRM files for ProfitLane (CRM Lead)
