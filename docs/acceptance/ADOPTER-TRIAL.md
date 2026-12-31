# Optional adopter walkthrough

The [1.0 release decision](1.0.0.md) on 2026-12-31 UTC made external walkthroughs optional.
Use this template to report how well the guide works. No independent sign-off is required.
Use synthetic files in a disposable repository with permission for all credential use, pushes,
pull requests, and merges. Keep secrets out of the report.

## Trial identity

- Exact npm version, dist-tag, and full or core distribution
- Git tag and immutable source SHA
- UTC date, operating system, Node.js, Git, and GitHub CLI versions
- Adopter name or handle
- Disposable repository and relevant PR/check links

## Follow the published guide

Start with [Getting started](../GETTING_STARTED.md) and [Releasing](../RELEASING.md).
Pin the exact published version. Record each result and any step that required outside help.

- [ ] Install the exact package from npm into a clean environment. Confirm its identity and CLI version.
- [ ] Initialize a disposable Git repository, review and commit its policy, and record `doctor` output.
- [ ] Have two workers claim disjoint scopes and submit committed work without either
      worker pushing or merging the protected branch.
- [ ] Observe one rejected validation and correct the worker input.
- [ ] Assemble and validate the corrected batch. Record the candidate SHA, base SHA,
      policy revision, and target repository.
- [ ] Publish through a protected PR. Confirm validation and provenance checks apply
      to the exact head and that no merge occurs before approval.
- [ ] Attempt a mismatched candidate approval and confirm it is refused. Then approve
      the exact candidate and observe the protected merge.
- [ ] Restart the broker process, run recovery/reconciliation, and confirm both tasks
      and the batch end in `merged` without duplicate publication.
- [ ] Follow the upgrade guide from an exact earlier published version using a separate
      disposable repository. Back up all broker runtime data, run migration/doctor, and
      verify old state and new work. Restore original bytes offline and check the old CLI
      can read its own state. Do not downgrade a live repository.

## Outcome

- Completed and failed steps with evidence links
- Unexpected behavior, missing instructions, or confusing terminology
- Reproduction steps for any issues
