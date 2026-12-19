# Code0 usage log (template)

Install: https://marketplace.visualstudio.com/items?itemName=frigga.code0

The assessment requires 3-5 documented activities. Use Code0 for real, then record each one honestly. Reviewers also check that you can explain every part of the code.

## Suggested activities (pick the ones you actually do)

1. **Explain the codebase.** Open the project in VS Code and ask Code0 to explain the request flow from `routes/applicationRoutes.js` to MongoDB. Verify by following the code and adding a `console.log` at each layer.
2. **Extend an API.** Ask Code0 to add a field or endpoint (for example `interviewDate` on Application, or a bulk-delete route). Verify with Postman/curl and add a test.
3. **Debug.** Break something deliberately (wrong ObjectId, missing token) and ask Code0 to help trace it. Verify the fix with `npm test`.
4. **Refactor.** Ask Code0 to review `DetailDrawer.jsx` and suggest splitting the AI tabs into components. Verify behaviour is unchanged in the browser.
5. **Testing.** Ask Code0 to propose edge-case tests for `parseInsights`. Verify each test fails when you break the code, then passes.

## Entry template

### Activity N: title
- **Prompt / goal:**
- **What Code0 produced or explained:**
- **What I changed or rejected, and why:**
- **How I verified it (tests, manual checks, reading docs):**
- **Final outcome:**
