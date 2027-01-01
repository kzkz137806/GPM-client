// GPM research client. Node.js 22+, no packages or credentials required.
import {request} from "node:https";
import {createPublicKey, randomBytes, verify} from "node:crypto";
import {pathToFileURL} from "node:url";

const endpoint = "https://aethmere.com/api/gpm/v1/check";
const version = "gpm-20270101-1";
const key = createPublicKey({
  key: Buffer.from("MCowBQYDK2VwAyEAb7DWK6q8JQyi5tR+gM8hBBg9e9CBZ7g3coF4mB2LxTM=", "base64"),
  format: "der", type: "spki"
});
const actions = new Set(["release", "abstain", "diagnostic_only", "fail_closed"]);

export async function check(number) {
  if (arguments.length !== 1 || !Number.isInteger(number) || number < 1 || number > 414)
    throw Error("INVALID_CASE");
  const id = randomBytes(16).toString("hex");
  const payload = JSON.stringify({case: number});
  return new Promise((resolve, reject) => {
    let timer;
    const bad = () => {
      clearTimeout(timer);
      reject(Error("NO_VERIFIED_DECISION"));
      req.destroy();
    };
    const req = request(endpoint, {
      method: "POST", rejectUnauthorized: true, maxHeaderSize: 8192,
      headers: {"Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload),
        "X-GPM-Request": id}
    }, res => {
      const sig = res.headers["x-gpm-signature"];
      if (res.statusCode !== 200 || res.headers["content-type"] !== "application/json" ||
          res.headers["x-gpm-version"] !== version || !/^[A-Za-z0-9+/]{86}==$/.test(sig ?? "") ||
          !/^[1-9]\d{0,2}$/.test(res.headers["content-length"] ?? "") ||
          Number(res.headers["content-length"]) > 256) return bad();
      let length = 0;
      const chunks = [];
      res.on("error", bad).on("aborted", bad).on("data", chunk => {
        length += chunk.length;
        if (length > 256) return bad();
        chunks.push(chunk);
      }).on("end", () => {
        try {
          const body = Buffer.concat(chunks).toString("utf8");
          if (!res.complete || length !== Number(res.headers["content-length"]) ||
              !verify(null, Buffer.from(version + "\n" + id + "\n" + body), key, Buffer.from(sig, "base64")))
            return bad();
          const result = JSON.parse(body);
          const {case: index, decision, sources} = result;
          if (index !== number || !actions.has(decision) || !Number.isSafeInteger(sources) ||
              sources < 0 || sources > 32 || (decision === "release" && !sources) ||
              body !== JSON.stringify({case: index, decision, sources})) return bad();
          clearTimeout(timer);
          resolve(result);
        } catch { bad(); }
      });
    });
    timer = setTimeout(bad, 15000);
    req.on("error", bad);
    req.end(payload);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length && !/^[1-9]\d{0,2}$/.test(args[0])))
      throw Error("INVALID_CASE");
    const result = await check(Number(args[0] ?? 1));
    console.log(JSON.stringify(result));
    process.exitCode = result.decision === "release" ? 0 : 1;
  } catch (error) {
    console.error(error.message === "INVALID_CASE" ? "Usage: node client.mjs [1-414]" :
      "No verified decision. Check your connection and try again later.");
    process.exitCode = 2;
  }
}
