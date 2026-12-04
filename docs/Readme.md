# Can I Get Out? — Documentation Index

This directory describes the planned product and its implementation standards. The application itself has not yet been scaffolded; code-level instructions below are intended to guide that build and must be updated as implementation decisions are made.

## Start here

- [Root README](../README.md) — what the product is, why it exists, who it serves, project status and hackathon checklist.
- [PRD](PRD.md) — user problem, audience, product scope and acceptance criteria.
- [Design](DESIGN.md) — result-page and share-card UX, visual hierarchy, states and accessibility.
- [Architecture](ARCHITECTURE.md) — components, data flow, providers, caching and share snapshots.
- [API](API.md) — provider boundaries, internal response proposal, calculations and error contract.

## Build and operate

- [Project implementation](PROJECT_IMPLEMENTATION.md) — phased build plan and definition of done.
- [Setup](SETUP.md) — workspace prerequisites and environment-variable handling.
- [Feature development](FEATURE_DEVELOPMENT.md) — implementation workflow and feature acceptance template.
- [Integrations](INTEGRATIONS.md) — CoinGecko, Jupiter, Solana wallet and social-preview behavior.
- [Authentication and security](AUTHENTICATION_AND_SECURITY.md) — API keys, wallet boundaries, privacy and threat notes.
- [Testing and QA](TESTING_AND_QA.md) — automated, integration, UX and release checks.
- [Debugging](DEBUGGING.md) — provider, data, wallet, share and environment triage.
- [Agent guidance](AGENTS.md) — non-negotiable rules for coding agents and contributors.

## Design asset

The static [Exit Card wireframe PNG](../assets/exit-card-wireframe.png) and editable [HTML reference](../assets/exit-card-wireframe.html) illustrate the intended social-card hierarchy. All numbers in that visual are sample data. They are not generated from a live CoinGecko or Jupiter response.
