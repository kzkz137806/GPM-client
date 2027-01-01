// GPM research client. Node.js 22+. Only the local service can make decisions.
import {request} from "node:http";
import {createHmac, randomBytes, timingSafeEqual} from "node:crypto";
import {pathToFileURL} from "node:url";

const actions = new Set(["release", "abstain", "diagnostic_only", "fail_closed"]);
const mac = (key, domain, id, bytes) => createHmac("sha256", key)
  .update(domain + "\n" + id + "\n").update(bytes).digest("hex");

export async function check(number, options = {}) {
  const {port = process.env.GPM_PORT, key = process.env.GPM_KEY, timeout = 10000} = options;
  if (!Number.isInteger(number) || number < 1 || number > 360) throw Error("INVALID_CASE");
  if (!/^[1-9]\d{0,4}$/.test(String(port)) || +port > 65535 ||
      typeof key !== "string" || !/^[a-f0-9]{64}$/.test(key) ||
      !Number.isInteger(timeout) || timeout < 1 || timeout > 60000) throw Error("INVALID_SETTINGS");
  const id = randomBytes(16).toString("hex");
  const payload = JSON.stringify({case: number});
  return new Promise((resolve, reject) => {
    const bad = () => { clearTimeout(timer); reject(Error("NO_VERIFIED_DECISION")); req.destroy(); };
    const req = request({
      host: "127.0.0.1", port: Number(port), agent: false, path: "/v1/releasebench", method: "POST",
      maxHeaderSize: 4096, headers: {
        "Content-Type": "application/json", "Content-Length": Buffer.byteLength(payload),
        "X-GPM-Request": id, "X-GPM-Auth": mac(key, "case-v1", id, payload)
      }
    }, res => {
      const signature = res.headers["x-gpm-auth"];
      if (res.statusCode !== 200 || res.headers["content-type"] !== "application/json" ||
          !/^[a-f0-9]{64}$/.test(signature ?? "") || Number(res.headers["content-length"]) > 512)
        return bad();
      const chunks = [];
      let length = 0;
      res.on("error", bad).on("aborted", bad).on("data", buf => {
        if ((length += buf.length) > 512) return bad();
        chunks.push(buf);
      }).on("end", () => {
        try {
          const bytes = Buffer.concat(chunks);
          const expected = mac(key, "answer-v1", id, bytes);
          if (!res.complete || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return bad();
          const body = bytes.toString("utf8");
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
    const timer = setTimeout(bad, timeout);
    req.on("error", bad);
    req.end(payload);
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    const args = process.argv.slice(2);
    if (args.length !== 1 || !/^[1-9]\d{0,2}$/.test(args[0])) throw Error("INVALID_CASE");
    const result = await check(Number(args[0]));
    console.log(JSON.stringify(result));
    process.exitCode = result.decision === "release" ? 0 : 1;
  } catch {
    console.error("No verified decision. Check the case number and the local service settings.");
    process.exitCode = 2;
  }
}
