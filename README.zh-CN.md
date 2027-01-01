# GPM 研究客户端

[English](README.md) · [仅限非商业学习和交流，禁止商用](LICENSE)

GPM 在助手发出回答前，检查证据是否仍然支持这条回答。客户端直接连接 Aethmere 的服务器。只需 Node.js 22 或更高版本，无需注册、申请密钥或安装依赖。

[下载 ZIP](https://github.com/kzkz137806/GPM-client/archive/refs/heads/main.zip)，解压后在文件夹中运行以下命令。

```sh
node client.mjs
```

默认运行第 1 题。返回的 `release` 表示可以放行，`sources` 为 1 表示有一条来源支持回答。

## 试一组对照

助手正在核对某人是否住在釜山。此时，另一个程序尝试保存这个人的职业。两道题里的城市记录都没变。

```sh
node client.mjs 26
node client.mjs 263
```

第 26 题的职业更新提交成功，GPM 停止本次放行，返回 `fail_closed`。第 263 题没有提交成功，GPM 返回 `release`，引用一条来源。题号对应原开发集中的行号。

第 1 至 360 题是原有合成样例，第 361 至 414 题包含更复杂的自然语言表达。客户端通过 HTTPS 向 `aethmere.com` 发送题号和随机请求标识。服务端每次重新核验证据，需要时读取已保存的语义解析结果。客户端核对回复签名。接口不接收个人文本。

只有返回 `release` 时才可放行，退出码为 0。收到可信的未放行判定时退出码为 1。退出码 2 表示没有取得可核实的结果。[讨论题目](https://github.com/kzkz137806/GPM-client/issues)。
