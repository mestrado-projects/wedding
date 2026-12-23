// Leva data/convidados.json (fora do Git) para a variavel CONVIDADOS.
// Atualiza o .env.local e gera data/convidados.env.txt, com o valor para colar na Vercel.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const { invites } = JSON.parse(readFileSync("data/convidados.json", "utf8"));
const ids = invites.map((convite) => convite.inviteId);
const repetidos = ids.filter((id, i) => ids.indexOf(id) !== i);
if (repetidos.length) throw new Error(`Ids de convite repetidos: ${repetidos.join(", ")}`);

// Apostrofo e cifrao tem significado especial no .env: vao como codigo do JSON
const valor = JSON.stringify(invites).replaceAll("'", "\\u0027").replaceAll("$", "\\u0024");
const env = existsSync(".env.local") ? readFileSync(".env.local", "utf8") : "";
const outras = env.split("\n").filter((linha) => linha && !linha.startsWith("CONVIDADOS="));
writeFileSync(".env.local", [...outras, `CONVIDADOS='${valor}'`, ""].join("\n"));
writeFileSync("data/convidados.env.txt", valor);

const pessoas = invites.reduce((total, convite) => total + convite.guests.length, 0);
console.log(`${invites.length} convites, ${pessoas} pessoas, ${(Buffer.byteLength(valor) / 1024).toFixed(1)} KB (limite da Vercel: 64 KB)`);
