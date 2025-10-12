# Security Policy

- Do not commit secrets. Use environment variables; see `.env.example`.
- Report vulnerabilities via private email; do not open public issues with exploit details.
- Dependencies are monitored via Dependabot and CodeQL.
- Logs must redact PII (names, emails, tokens).
- Default rate limiting and Helmet are enabled in production configuration.
