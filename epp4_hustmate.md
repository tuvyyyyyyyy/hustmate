# TESTING LOG — HUSTMATE

| Field | Value |
|---|---|
| DocID | HUSTMATE_testing-log |
| Project | HUSTMATE |
| Coverage | Log internal testing results, bug tracking, and feature improvement |
| Version | v0.1 |
| Document Type | Report |
| Issue Date | |
| Status | ☒ Draft ☐ Review ☐ Released |
| Confidentiality | ☐ Public ☒ Internal ☐ Strictly Confidential |

## REVISION HISTORY

| Version | Date | Changes | Author |
|---|---|---|---|
| v0.1 | 19/10/2026 | Initial draft (TBD) | Pham V. Tu, Nguyen T. H. Linh, Vu T. Thao, Julia Peris |

---

## Testing Log Guideline

To ensure all feedback, suggestions, and issues from test runs are clearly tracked and addressed, follow this guideline when logging items into our sheet.

1. **ID:** Follow the sequential format: TL-001, TL-002, TL-003, etc.
2. **Date Logged:** The date you tested and found the issue (Format: DD/MM/YYYY, e.g., 19/10/2026).
3. **Reporter:** Select your name from the dropdown list.
4. **Type:** Select the category that best describes your entry:
   - **Bug:** Something is broken or doesn't work as expected (e.g., clicking a button causes an error, form fails to submit, broken links).
   - **Enhancement:** An existing feature works, but could be made faster, smoother, or easier to use (e.g., auto-filling standard fields, adding a confirmation dialog before deletion).
   - **New Feature:** A brand-new functionality that does not exist yet (e.g., add a "Bookmark" button, export to PDF).
   - **UX/UI:** Visual or layout issues (e.g., misalignment, colors that are hard to read, responsive issues on mobile screens).
   - **Content:** Typos, confusing wording, missing text labels, or incorrect placeholder text.
5. **Module/Screen:** The specific page or feature area where you noticed the item.
   - Tip: Think of the navigation menu or URL.
   - Examples: Landing/Home, Login/Register, Profile, Matching, Chat/Messaging, Dashboard.
6. **Description:** A brief, clear summary of what happened or what you want to improve/add/remove.
   - For bugs: What did you do, and what went wrong? (e.g., "Clicked 'Connect' on user profile, but no request was sent and no feedback alert appeared.")
   - For ideas/requests: What change do you propose?
7. **Screenshot link (if any):**
   - Take a screenshot of the issue (or error message).
   - Upload the image to our team's shared Google Drive folder `testing-log_screenshots`
   - Copy the shareable link (make sure permission is set to "Anyone can view") and paste it there.
8. **Assignee:** Leave blank if you are unsure; the PM will assign someone to handle it.
9. **Status:**
   - Default when logging is Open.
   - Updates to Doing when being worked on, and Resolved once completed.
10. **Resolution/Notes:** Reserved for notes by the person fixing it (e.g., "Fixed in latest build", "Deferred to next sprint", "Cannot reproduce").

---

## Testing Log

| ID | Date Logged | Reporter | Type | Module/Screen | Description | Screenshot (if any) | Assignee | Status | Resolution/Notes |
|---|---|---|---|---|---|---|---|---|---|
| TL-001 | 19/10/2026 | Pham V. Tu | Bug | Matching | Connection request sent did not arrive properly | | Pha… | Resolved | |
| TL-002 | 19/10/2026 | Nguyen T. H. Linh | New Feature | Settings | Add a language switcher (EN/VI) option in settings to better support both international students and local students | TL-002 | | Open | TL-002 Suggested resolution |
| TL-003 | 19/10/2026 | Vu T. Thao | New Feature | Registration / Onboarding | Add an Interest Selection page after account registration to collect users' interests for personalized matching. | TL-003 | | Open | TL-003 Suggested resolution (note: users can select Interests & Skills in Edit Profile, but the app does not yet use them to personalize content or recommendations) |
| TL-004 | 19/10/2026 | Vu T. Thao | UX/UI | Find peers | Reorganize the Find Peers page to prioritize peer discovery and matching. Move the Campus Guide to a separate section or secondary page. | TL-004 | | Open | |
| TL-005 | 19/10/2026 | Vu T. Thao | Enhancement | Matching | Add a "Why you match" section showing shared interests, connection goals, and language compatibility. | TL-005 | | Open | |
| TL-006 | 19/10/2026 | Vu T. Thao | New Feature | Registration / Onboarding | Add an onboarding guide after registration to introduce key buttons and main features step by step. | TL-006 | | Open | [image] TL-006 Suggested resolution |
| TL-007 | 19/10/2026 | Vu T. Thao | New Feature | Navigation / Messaging | Add a dedicated Messages section to the main navigation for easier access to conversations. | TL-007 | | Open | TL-007 Suggested resolution |
| TL-008 | 19/10/2026 | Vu T. Thao | Content | Hangouts | Standardize date and time formats across all hangout cards. | TL-008 | | Open | |
| TL-009 | 21/10/2026 | Nguyen T. H. Linh | Enhancement | Matching / Hangouts | Rank and prioritize peers and Hangout posts based on how well they match the user's selected tags, hobbies, and profile preferences. | | | Open | |
| TL-010 | 23/10/2026 | Pham V. Tu | Bug | Matching / Hangouts | Although the "I'm interested/Join" feature works, the activity creator doesn't receive notifications and can't manage their hangout. | TL-010 | | Open | |
| TL-011 | 2/12/2026 | Nguyen T. H. Linh | Bug | Chat / Messaging | After closing and reopening a chat, only the initial automatic messages remain; newly sent messages and replies are not saved. | TL-011 | | Open | |
| TL-012 | 2/12/2026 | Nguyen T. H. Linh | Bug | Chat / Messaging | Messages sent in chat fail to reach the recipient. | TL-012 | | Open | |
