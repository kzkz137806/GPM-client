# GPM research client

[中文](README.zh-CN.md) · [Noncommercial study and exchange only](LICENSE)

## Review two cases in your browser

An assistant is checking which city someone lives in. During the check, another process tries to save that person’s occupation. The city record stays the same.

- **Line 26** — The occupation update commits before the check finishes.
- **Line 263** — The occupation update never commits.

Would you return the city in each case? What would you check again, if anything? [Share your reasoning in Issues](https://github.com/kzkz137806/GPM-client/issues). No installation, key or service access is needed to discuss the cases.

## Running the client

Live decisions require a private service on the same computer. There is no public endpoint. The [client](client.mjs) sends only a case number (1–360) to 127.0.0.1 and verifies each reply.

For authorized integrations, the launcher supplies the connection settings. With Node.js 22 or later, run `node client.mjs 26` in that environment. The JSON result contains the case number, decision and source count. Exit code 0 means release, 1 means a verified decision withheld release, and 2 means no verified decision was available.
