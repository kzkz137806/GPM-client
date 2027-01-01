# GPM research client

[中文](README.zh-CN.md) · [Noncommercial study and exchange only](LICENSE)

This package sends one development case number to a private service on the same computer. Obtain a session key and port from the local service operator. Set `GPM_KEY` and `GPM_PORT` in the client environment. Keep the key out of command arguments and logs. Use Node.js 22 or newer.

```sh
node client.mjs 1
```

Valid case numbers range from 1 to 360. The request carries a case number and authentication headers. The client never accepts memory records, documents or prompts. It connects only to 127.0.0.1 and requires a verified service reply for each call. There is no public endpoint or offline mode.

The JSON response reports the case number, decision and source count. Exit code 0 means release. Code 1 means a verified response withheld release. Code 2 means the client could not obtain a verified decision. Withhold release in both failure cases.

This client is a new distribution with the local interpreter and dataset excluded. Use is limited to the terms in LICENSE.
