# FindIt API smoke-test report

Date run: 2026-11-29
Target: local API at `http://localhost:5000/api`
Method: automated HTTP smoke checks against the running API; synthetic records were removed after the run.

## Result

**22 checks passed.** No test accounts, items, or claims from this run were left in MongoDB.

- Health endpoint responds successfully.
- Anonymous access to a protected route is rejected.
- User registration returns access tokens; refresh tokens rotate and logout succeeds.
- Found items can be created and filtered by type, category, place, and title keywords.
- Claims can be submitted, listed in both requester and owner inboxes, approved, and rejected.
- After approval, the claimant receives the owner's email and the item's suggested handover place.
- A found listing matching a lost listing by category, title keyword, and date appears in possible matches.
- Item statistics endpoint returns aggregation results.
- Admin routes reject a normal user, allow an admin, and admin removal succeeds.

## Newman Postman collection run

On 2026-11-29, the project Postman collection was run locally with Newman against the running API. **24 requests and 45 assertions passed.** The run exercised user registration/login, refresh/logout, browsing and aggregation, found/lost listings, a matching suggestion, a claim through approval, released handover details, regular-user admin denial, and listing cleanup. Synthetic test accounts and any leftover test listings/claims were removed afterward.

The JUnit-format run result is saved at `docs/Postman-run-report.xml`. This is a Newman run of the Postman collection, not a screenshot of the Postman desktop application.
