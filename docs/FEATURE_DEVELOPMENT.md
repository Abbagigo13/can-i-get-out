# Feature Development

## Workflow

1. **Start from a user task.** State who needs the feature, what decision it supports, and what success looks like.
2. **Define source and units.** Identify provider field, freshness, decimals, output denomination and missing-data behavior before drawing a success state.
3. **Agree on scope.** Check the feature against the MVP and non-goals in [PRD](PRD.md). Quote-only means no transaction build, signing or submission.
4. **Design failure states.** Include invalid input, unsupported token, partial data, provider timeout, stale result and no route where relevant.
5. **Implement behind a boundary.** Provider requests belong in adapters/server code; presentation components consume normalized internal types.
6. **Test calculations and privacy.** Test decimals, values, errors, wallet disconnect and share redaction.
7. **Update docs.** Revise README, API, setup, architecture and QA instructions where behavior changes.
8. **Review the real interface.** Check mobile viewport, keyboard flow, color contrast, social image and full mint verification.

## Branch and change conventions

Use short, descriptive branch names such as `feature/quote-result`, `fix/decimal-rounding`, or `docs/setup`. Keep changes scoped; avoid mixing provider migrations with unrelated visual redesign. Every user-facing feature should include tests and a concise summary of changed behavior.

## Feature acceptance template

```md
### User and task
Who is this for, and what are they trying to accomplish?

### Acceptance criteria
- Given ...
- When ...
- Then ...

### Data contract
Source, field, units, timestamp, precision, null behavior.

### Privacy/security
What user information is read, stored, logged, or shared?

### Error and stale states
What happens if each required provider is unavailable?

### Tests
Unit, integration, UI, accessibility, manual device/browser checks.
```

## Specific implementation guidance

- Use mint addresses as canonical IDs; never key data by ticker.
- Keep raw token/USDC amounts as integer atomic units or decimal strings.
- Use decimal-safe math for prices and percentages.
- Mark the reference value and route output as different sources and different concepts.
- Make any tracked-reserve total’s aggregation explicit and de-duplicate pool identifiers.
- Avoid a single composite grade unless a future PRD defines a transparent, validated methodology.
- Build accessible text labels into visual status indicators.
- Treat snapshot creation as public sharing and ask before including personal amounts.

## Review checklist

- [ ] The flow works without a connected wallet.
- [ ] No signing or transaction submission was introduced.
- [ ] Errors are clear and actionable without exposing provider internals.
- [ ] Data values retain correct decimals and timestamps.
- [ ] No stale quote appears live.
- [ ] Sources and methodology are visible.
- [ ] Personal wallet information is absent from shares and telemetry.
- [ ] Tests pass and docs describe the built behavior, not intended behavior.
