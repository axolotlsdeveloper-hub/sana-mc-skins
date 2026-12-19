# Security Policy

## Architecture Note

Skin Viewer is a static, client-side web application with no backend server, database, authentication, or telemetry. Local `.png` uploads stay entirely inside browser memory. Remote username lookups call public CORS-enabled Mojang profile proxies (`api.minetools.eu`, `crafthead.net`, `playerdb.co`) and `textures.minecraft.net` over HTTPS.

## Reporting a Vulnerability

If you discover a security issue (such as XSS, unsafe URL handling, or workflow misconfiguration), please report it privately using **GitHub Security Advisories** on the repository rather than opening a public issue.

Please include:
- A concise description of the issue and potential impact.
- Reproduction steps or a minimal proof of concept.
