# Contributing to EventHorizon

Thank you for your interest in contributing to EventHorizon.

EventHorizon is an independent technology organization working across software engineering and applied technological research.

Our work is organized into two divisions:

- **EventHorizon-Web** — software development, digital products and engineering solutions.
- **EventHorizon-AI** — artificial intelligence, predictive modeling and quantitative research.

We welcome focused contributions that improve software quality, engineering practices, research reproducibility, documentation and technical reliability.

---

## Projects and Divisions

Contributions may target different repositories within the organization.

### Software Engineering — EventHorizon-Web

Focus areas include:

- Website and application development.
- Frontend and backend engineering.
- UI/UX design and accessibility.
- APIs and database integration.
- Infrastructure and deployment.
- Software testing and maintenance.
- Security and reliability.

### Research — EventHorizon-AI

Research repositories include:

| Repository | Focus | Status |
|---|---|---|
| [demand-m5](https://github.com/EventHorizon-ia/demand-m5) | Retail demand forecasting research | Frozen |
| [eventhorizon-demand](https://github.com/EventHorizon-ia/eventhorizon-demand) | Forecasting API and model serving | Frozen |
| [crypto-h0-edge](https://github.com/EventHorizon-ia/crypto-h0-edge) | BTC/USDT quantitative research | Frozen |
| [eventhorizon-crypto](https://github.com/EventHorizon-ia/eventhorizon-crypto) | Historical execution and dashboard code | Frozen |
| [honest-validation-toolkit](https://github.com/EventHorizon-ia/honest-validation-toolkit) | Time-series validation methods | Shared research library |

Research repositories are currently not under active development. Contributions to these projects should be discussed through an issue before substantial work begins.

---

## Good First Contributions

Some useful starting points include:

- Improving documentation and README clarity.
- Fixing typos and broken links.
- Adding tests and reproducible examples.
- Improving error handling.
- Improving code organization.
- Adding CI workflows.
- Improving accessibility and responsive layouts.
- Improving frontend and backend reliability.
- Reviewing dependencies and security configurations.
- Improving research documentation and reproducibility.

Small, focused contributions are generally easier to review and integrate.

---

## Before Opening an Issue

Please search existing issues before creating a new one.

When opening an issue, include:

- The repository affected.
- A clear title.
- The problem or proposed improvement.
- Expected and actual behavior, when applicable.
- Steps to reproduce the problem.
- Relevant logs or screenshots.
- Environment and dependency information.
- A minimal reproducible example, when possible.

For larger proposals, explain the intended scope, technical approach, expected impact and potential limitations.

---

## Opening a Pull Request

1. Fork the relevant repository.
2. Create a focused branch:

```bash
git checkout -b feature/short-description
```

3. Implement a small, well-defined change.
4. Add or update tests when applicable.
5. Run relevant checks locally.
6. Open a pull request with a clear description.

A good pull request should explain:

- What changed.
- Why the change is necessary.
- Which issue it addresses, if applicable.
- How the change was tested.
- Any relevant screenshots or output examples.

Example:

```markdown
## What changed

Improved responsive navigation on the homepage.

## Why

The previous navigation was difficult to use on smaller screens.

## Testing

Verified the layout on desktop and mobile viewport sizes.
```

---

## Engineering Standards

Contributions to software projects should prioritize:

- Readability and maintainability.
- Clear separation of responsibilities.
- Appropriate error handling.
- Meaningful tests.
- Security-conscious implementation.
- Documented dependencies and configuration.
- Responsive and accessible interfaces where applicable.

Do not commit credentials, API keys, private information or sensitive production data.

Security testing must only be performed on systems for which appropriate authorization has been obtained.

---

## Research and Validation Standards

EventHorizon values rigorous and reproducible research.

When contributing to research repositories, follow these principles:

- Use appropriate temporal validation for time-series problems.
- Prevent data leakage.
- Clearly separate training, validation and test data.
- Document baselines and evaluation procedures.
- Report limitations and negative results.
- Avoid unsupported claims about profitability, accuracy or business value.
- Provide reproducible code, configurations and dependency information.

Technical performance must not be presented as evidence of commercial or economic viability without appropriate validation.

---

## Code Style

General guidelines:

- Prefer clear, readable and maintainable code.
- Use descriptive names.
- Keep functions and modules focused.
- Document public interfaces.
- Keep dependencies minimal and justified.
- Follow the conventions established by the target repository.

For Python projects:

- Use type hints where practical.
- Include docstrings for public functions and classes.
- Follow the project's existing formatting and linting configuration.

For web projects, follow the established framework and project conventions.

---

## Commit Messages

Use short, descriptive commit messages.

Examples:

```bash
git commit -m "docs: update project documentation"
git commit -m "feat: add responsive navigation"
git commit -m "fix: correct API error handling"
git commit -m "test: add validation coverage"
git commit -m "refactor: simplify database access"
```

Conventional prefixes such as `feat`, `fix`, `docs`, `test` and `refactor` are encouraged.

---

## Review Process

Maintainers may request changes to improve:

- Technical correctness.
- Security.
- Code quality.
- Documentation.
- Reproducibility.
- Consistency with project architecture.

Please respond respectfully to review feedback.

Contributions are reviewed according to their technical merit, relevance and alignment with the repository's scope.

---

## Questions

If you are unsure where to start, open an issue describing:

```text
Area: Web / Software / AI Research / Documentation

Repository: relevant repository

Proposal: short description of the contribution

Experience level: beginner / intermediate / advanced
```

---

Thank you for your interest in EventHorizon.

**Engineering what comes next.**
