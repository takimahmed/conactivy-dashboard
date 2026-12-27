# Developer notes: Admin dashboard

The admin dashboard is the web tool for the Conactivy team. It is a **working front-end demo** (plain HTML, CSS and JavaScript, no dependencies). It has no server: data is sample data kept in the browser (localStorage) and the sign-in is a demo. A developer needs to connect it to a real backend.

## What is real and what is demo
| Area | Now | To build |
|---|---|---|
| Sign-in | Email and password form and a Google button with sample accounts | Real Google sign-in, only invited team members |
| Data | Seeded sample data in `js/data.js` | API and database |
| Actions | Change state in the browser, write an audit entry | Server-side actions with the same rules |
| Permissions | Role checks in `js/core.js` (`ROLES`, `can`, `need`) | Enforce on the server too |

## Pages and what each one does
| Page | Purpose |
|---|---|
| Overview | To-do counts, check-ins, revenue, recent activity |
| Phase coverage | Lists everything built for Phases 1, 2 and 3 |
| Businesses | Approve, reject (with reason), ask for information, suspend, restore |
| Heatwaves | Approve with price change, reject, cancel |
| Promotions | Approve, reject, remove |
| Sponsored ads | Review queue, all campaigns, ad rules, pricing and billing |
| Reports | Take action or dismiss |
| Scan checks | Flagged QR scans: remove points or mark fine |
| Events, Stories | Review and remove |
| Highlights, Challenges | Review and remove |
| Places | Categories, cities, content rules |
| Subscriptions | Change package, extend trial, cancel |
| Employee accounts | Suspend or restore |
| Tips and forecasts | Switch tips on or off, set thresholds, forecast limits |
| Locations | Approve or remove extra business places |
| Awards and ranking | Edit and publish monthly awards, Germany-wide ranking switch |
| Packages and prices | Package prices and limits, add-ons, trial, Heatwave price, VAT |
| Data and privacy | Minimum data limits, public busy times, anonymous exports |
| Users, Account requests | Suspend, adjust XP, complete deletion and export requests |
| Payments | Refund, retry, export |
| Team and roles | Invite, remove, edit role permissions |
| Reward Points, XP and levels, Ranking and score | Points rules, level steps, Business Score weights (25/25/20/15/15) |
| Notifications | Send to a group, with a confirm step |
| App control | Feature switches, maintenance mode with schedule |
| Email templates, Analytics, Audit log, Settings | As named |

## Rules
- Every admin action writes an audit entry (who, what, target, detail). Audit entries can't be edited.
- Roles: **Owner** (all), **Support** (reviews, reports, content, users), **Finance** (payments, packages, ads billing), **Moderator** (reports, content). Owners can edit what the other roles can do. The last Owner can't be removed.
- Destructive actions (suspend, reject, remove, refund, delete) ask for confirmation and usually a reason. The reason is shown to the business or user.
- Business Score weights must add up to 100%.
- The "Sponsored" label on ads is locked on.

## Files
`index.html`, `css/app.css`, `js/core.js` (router, tables, modals, roles), `js/data.js` (sample data), `js/pages1.js` and `js/pages2.js` (pages). Design versions of the screens are in the design canvas and in the phase repos (`admin/` in phase 1, and the admin sections of phases 2 and 3).

## Decisions already made (confirmed with the client's contact)
- **Mobile app only for now.** The business side lives in the same app as a business mode. Business bottom navigation: Home, Stats, + Create, Ranking, More. The admin dashboard is a web page for our team.
- **One point system for businesses: Reward Points.** They replace the old stamp cards. One verified QR check-in earns 1 point, once a day per business (configurable). **XP** is separate, only for guest levels, and is never shown to businesses and never redeemable.
- **Reward wizard:** templates first (percentage, fixed amount, free product, 2 for 1, event access, challenge, special promotion), with "More options" for limits, dates and terms.
- **A visit is a verified visit.** Only a QR check-in counts as a physical visit. Profile views, map taps and story views are digital interactions and are always shown separately. Never label them "visits".
- **Occupancy** is shown only when the business has set a capacity and there are enough check-ins. Otherwise use the words "check-in activity" or "activity indicators".
- **Privacy:** businesses only see aggregated numbers. No names, no private location history. Favorites are shown as a count only. Statistics for groups smaller than 10 people are hidden.
- **Business Score (0 to 100)** uses the client's weights: visitor activity 25%, user interactions 25%, ratings 20%, events and promotions 15%, customer retention 15%. Normalised for business size, recency-weighted, shows "Insufficient data" when there is too little. **Paid promotions, Heatwaves and ads never change the organic score or rank.**
- **Roles in the business app:** Owner / Admin, Manager, Employee, as in the PRD. Admin dashboard roles (our proposal): Owner, Support, Finance, Moderator.
- **Style:** dark theme, violet accent, glass cards, no unnecessary shadows. Fonts: Bricolage Grotesque (headings) and Instrument Sans (text). English only for now.

## Suggested numbers (ours, to confirm with the client)
| Item | Value |
|---|---|
| Packages | Basic 120 EUR, Pro 250 EUR (matches the client's 250 EUR idea), Business 590 EUR, per month |
| Free trial | 14 days |
| Heatwave | 10 EUR per hour (client example: 50 EUR for 5 hours) |
| Sponsored ads | about 12 EUR per 1,000 people reached, smallest budget 20 EUR |
| VAT | 19% |
| Smallest group shown in statistics | 10 people |
| Check-ins needed before occupancy / activity map shows | 30 / 50 a month |
| History needed before forecasts show | 60 days |

All names, numbers and photos in the designs are sample content.

## Backend notes
- **QR check-in:** use a signed, rotating or per-venue token and validate on the server. Rules we designed for: one scan per guest per business per day, scans only while open, guest near the venue, and flag many scans in a short time. Flagged scans are held until the admin decides (see "Scan checks" in the dashboard).
- **Reward redemption QR:** unique and single-use, expires, validated on the server. Prevent reuse, screenshots, expired codes and duplicate transactions.
- **Payments:** the designs show card and PayPal. Package changes are charged fairly (only the difference for the rest of the month). Failed payments are retried 3 times, then the service pauses.
- **Audit log:** every admin action (who, what, target, detail) must be stored and can't be edited.
- **GDPR:** opt-in location, data minimisation, deletion and export requests answered within 30 days, retention policy to be defined with the client.

## Open questions for the client
1. How exactly are physical visits verified at launch (QR only, or also another method)?
2. Business Score: the formula details and the anti-manipulation rules need a final review.
3. Which payment provider? Card and PayPal are shown in the designs.
4. Google Business Profile: should reviews and posts be synced? (asked in the first brief)
5. Data retention periods.
6. Launch city and scale: Frankfurt first, then Germany.
