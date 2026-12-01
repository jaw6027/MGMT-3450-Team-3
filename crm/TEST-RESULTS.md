# CRM validation — December 1, 2026

The optional `node crm/test-crm.cjs` suite completed successfully: **20 grouped browser checks passed** using existing Playwright and system Chromium. Test edits were made only in isolated browser profiles and discarded; no actual outreach occurred. Screenshots show the original seed dashboard, not test prospect data.

Verified:

1. Dashboard, shared brand stylesheet, default logo and 25 records load.
2. All supplied scores/contacts are preserved; stages are Research or Ready for Outreach; no fabricated history, interest, equipment or interview findings.
3. Scoring explanation includes eight weighted criteria, boundaries and assessment limitations.
4. Search finds company names and relevance text; no-result state can be cleared.
5. All eight filters work. California has four records, including TTMS's potential-only local pilot badge.
6. Fit, priority and name sorting work; best-contact view ranks eligible prospects.
7. Details show missing values as Not listed, correct source/website links, mailto/tel destinations and safe external-link attributes.
8. Saved pipeline, contact/follow-up fields, pilot interest and research survive refresh.
9. Follow-ups show entered next actions; Product Insights deduplicates structured tags per prospect and links to their records.
10. Add works; manual scores require a reason; HTML-like user input renders as plain text.
11. Next-follow-up and recent-contact sorting work; overdue follow-ups are distinguished.
12. Upcoming dates are distinguished; removing an override restores the live checklist total.
13. Delete confirmation accepts/cancels correctly and deletion survives refresh.
14. Best-contact view includes due follow-ups and excludes customers.
15. Backup export generates a JSON download.
16. Reset confirmation accepts/cancels correctly and restores exactly the original 25 seed records.
17. All four views fit 320, 390, 768, 1024 and 1440px; the 320px detail/edit panel fits; keyboard focus and Escape work.
18. No uncaught JavaScript errors, external resource requests or failed local assets.
19. Unreadable localStorage is reported and left untouched.
20. A storage write failure keeps session changes and clearly warns that they are unsaved.

Additional review: desktop/mobile screenshots were visually inspected. CRM colors and typography derive from official brand variables; no replacement color codes or font families were introduced. The preview ZIP is checked for integrity and byte equality with its included source files, including unchanged shared brand assets.

## Direct-file limitation

An actual navigation to `file:///workspace/MGMT-3450-Team-3/crm/index.html` was attempted. The managed Chromium browser rejected it with **ERR_BLOCKED_BY_ADMINISTRATOR**. No policy workaround was attempted. The 20 behavioral checks therefore used a temporary local HTTP server that was closed after the run. The app uses classic local scripts, relative assets and localStorage, with no network APIs, modules or server endpoints. Direct opening and file-origin persistence still need verification in the reviewer's regular browser, whose file storage policy may vary.

## Scope and external checks

Only CRM files were changed; tracked brand, website, social folders and repository-root files remain unchanged. The original `crm/README.MD` placeholder was expanded into `crm/README.md`, with its original description retained. Only one README filename is used so downloads work on case-insensitive filesystems. Validation does not deploy a service or synchronize browser records; GitHub publication is a separate user-authorized step.

Contact information, company services, links' remote availability and actual interest have not been independently verified. Tests validate link destinations and behavior locally, not external business claims or email/phone deliverability. This is not an assistive-technology audit; keyboard, labels, modal semantics, responsive layout, explicit status labels and brand contrast were checked, but no screen-reader user study was performed.
