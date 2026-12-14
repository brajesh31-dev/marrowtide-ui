# Release checklist

1. Run contracts, package isolation tests, browser tests and static build on the exact default-branch SHA.
2. Deploy the same SHA to GitHub Pages. Verify the gallery and each isolated component route over HTTPS.
3. Verify open issues, PRs, and repository dependency/security results. Confirm license and release target.
4. Create a new stable GitHub release on that verified SHA without reusing historical tags.
5. Dispatch the GitHub Package workflow with the release tag. It checks release state, the exact built version, and required CI/Pages on that SHA, then publishes and verifies each independent package.
6. Public npm (npmjs.com) is a separate, owner-managed release. The GitHub package workflow does not target it. Verify each channel independently and record what was not checked.
