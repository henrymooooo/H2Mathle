# H2Mathle Git Workflow

This project-local rule overrides the global `git-desktop-workflow` rule for the `H2Mathle` repository only.

- After completing and verifying changes in `H2Mathle`, automatically stage **only the files touched by the current task** (never unrelated untracked files), commit with a concise message, and push to `origin`.
- If `git push` is rejected solely because `origin/main` has newer non-conflicting commits (such as automated `screenshot.png` updates), rebase onto `origin/main` and push. Stop and report to the user if there is a conflict or authentication error.
