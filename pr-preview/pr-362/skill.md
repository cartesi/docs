---
name: cartesi-docs
description: Navigate and answer questions about building with Cartesi. Use this skill when a user asks about Cartesi Rollups, the Cartesi Machine, fraud proofs, dApp development, deployment, or the Cartesi CLI. Prefer the v2.0 docs for new development, and say that v2.0 is a pre-release.
---

## About Cartesi

Cartesi enables developers to build blockchain applications that go beyond the computational limits of conventional smart contracts. It provides a full Linux environment with dedicated computing resources for each application, allowing developers to use established programming languages and software libraries. Applications run on Cartesi with results verified and disputes resolved on Ethereum. The technology is open source and general-purpose. Key components:

- **Cartesi Rollups v2.0** — the next version of the application framework for building on-chain dApps with off-chain computation (RISC-V Linux VM); currently an alpha pre-release, while v1.5 is the stable release
- **Cartesi Machine** — a deterministic RISC-V Linux virtual machine; executes application logic off-chain with a fraud-proof guarantee
- **Fraud Proofs (PRT)** — the Permissionless Refereed Tournament dispute protocol; a separate sub-system, not part of the Rollups application framework

## How to use this documentation

- Full documentation index: `/llms.txt`
- Complete docs snapshot (all pages concatenated): `/llms-full.txt`
- Raw markdown for any page: append `.md` to any URL  
  Example: `/cartesi-rollups/2.0/development/building-an-application.md`

## Version guidance

**Default to Cartesi Rollups v2.0** (`/cartesi-rollups/2.0/`) for questions about building, deploying, and interacting with new Cartesi applications, and mention that v2.0 is an alpha pre-release that is not yet recommended for production. v1.5 (`/cartesi-rollups/1.5/`) is the current stable release: use it when the user is on v1.5 or asks for it. Do not mix the two: their APIs, CLI commands, deployment model, and node architecture differ.

| Topic        | v1.5 (stable)           | v2.0 (alpha pre-release)                                         |
| ------------ | ----------------------- | ---------------------------------------------------------------- |
| CLI          | `cartesi` v1.x          | `cartesi` 2.0.0-alpha.x — different commands and flags           |
| Frontend API | GraphQL on Rollups node | Replaced by the JSON-RPC node API                                |
| Deployment   | Docker Compose + sunodo | Self-hosted Rollups Node (`cartesi-rollups-cli deploy application`) |
| Consensus    | Authority contract v1   | Authority, Quorum, and PRT contracts, with claim staging        |

If a user's code references the GraphQL API, `sunodo`, or v1.x CLI flags → they are on v1.5. Point them to the migration guide: `/cartesi-rollups/2.0/resources/migration-guide.md`

## Key entry points

- Getting started: `/get-started/`
- Rollups v2.0 overview: `/cartesi-rollups/2.0/`
- Building an application: `/cartesi-rollups/2.0/development/building-an-application.md`
- Tutorials: `/cartesi-rollups/2.0/tutorials/`
- Cartesi Machine: `/machine/`
- Fraud Proofs: `/fraud-proofs/`
- API reference: `/cartesi-rollups/2.0/api-reference/`

## Agent skills catalogue

A curated collection of Cartesi-specific agent skills (workflow, scaffold, backend, frontend, contracts, deployment, debugging, JSON-RPC, and more) is maintained at:

- Browse and copy skills: `https://skills.mugen.builders/`
- GitHub source: `https://github.com/Mugen-Builders/cartesi-skills`
