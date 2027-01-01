# GPM research client

[中文](README.zh-CN.md) · [Noncommercial study and exchange only](LICENSE)

GPM checks whether the evidence still supports an answer just before an assistant sends it. Run a case against Aethmere’s service with Node.js 22 or later. You don’t need an account, an API key or any packages.

[Download the ZIP](https://github.com/kzkz137806/GPM-client/archive/refs/heads/main.zip), unzip it and run this in the extracted folder.

```sh
node client.mjs
```

Case 1 returns `release` with one source.

## Try a pair

An assistant is checking a city record for Busan. Another process tries to save an occupation while the check is in progress. The city stays the same.

```sh
node client.mjs 26
node client.mjs 263
```

In case 26 the write commits. GPM stops the pending answer (`fail_closed`). In case 263 the write never commits. GPM returns `release` with one source. The two numbers refer to rows in the original development set.

Cases 1–360 are the original synthetic examples. Cases 361–414 cover more complex language. The client sends the case number and a random request ID over HTTPS to `aethmere.com`. The server checks the evidence for each request using stored semantic readings where needed. The client verifies the signed reply. There is no field for personal text.

Only `release` permits the answer (exit 0). A verified decision to withhold it exits 1. Exit 2 means there is no verified decision. [Discuss the cases](https://github.com/kzkz137806/GPM-client/issues).
