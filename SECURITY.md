# Security policy

[繁體中文](SECURITY.zh-TW.md)

The current 0.1.x line receives fixes. This project has not undergone an independent security audit.

Notes are plaintext in browser localStorage, not encrypted. Backups include all notes and archive. The server must remain loopback-only; it has no account authentication. Do not use it as a public multi-user note server. Text-only rendering and CSP reduce injection risks but are not an independent security audit.

Before public release, the owner should enable GitHub private vulnerability reporting. Report flaws through **Security → Report a vulnerability** when available. Otherwise open an issue requesting a private contact channel, without sensitive details. Do not disclose real secrets or personal data. No response-time guarantee is offered.
