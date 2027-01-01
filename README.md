# GPM research client

[中文](README.zh-CN.md) · [Noncommercial study and exchange only](LICENSE)

GPM checks whether the evidence for an answer still holds just before an assistant sends it. You can [read the client code](client.mjs) and [join the discussion](https://github.com/kzkz137806/GPM-client/issues/1) in your browser. Running the cases requires a private service, so the download alone cannot run them.

## Would you answer with the city?

Someone asks, “Which city does Alex live in?” The assistant finds a record that says Lisbon. While it checks that record, another process tries to save Alex’s occupation. The city record stays the same.

- **A.** The occupation is saved before the city check ends.
- **B.** The occupation is never saved.

Would you answer “Lisbon” in both cases? What, if anything, would you check again? [Reply here](https://github.com/kzkz137806/GPM-client/issues/1). No installation or key is needed.

<details>
<summary>For readers of the original development kit</summary>

A and B correspond to rows 26 and 263 of the original examples. The name and city above are illustrative. The public client sends a case number to a service on the same computer and verifies the reply. There is no public endpoint.

</details>
