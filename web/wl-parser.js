/* A small parser for the course's Wolfram Language subset.
   Offsets refer to the original input. Only syntax trees reach the evaluator. */
function parseWL(source) {
  function fail(message, at) { throw Object.assign(new Error(message), {at}); }
  if (source.length > 12000) fail("Use at most 12,000 characters per run.", 12000);
  const tokens = [];
  const lex = /\s+|\(\*|"(?:[^"\\]|\\.)*"|(?:\d+\.(?!\/)\d*|\.\d+|\d+)(?:\*\^[+-]?\d+)?|[a-zA-Z$][a-zA-Z0-9$]*_?|\[\[|:=|==|!=|>=|<=|&&|\|\||\/\.|->|\/\/|[+\-*/^=.,;(){}\[\]<>!]|./gy;
  let comment = 0, start = 0;
  for (let at = 0; at < source.length;) {
    if (comment) {
      if (source.startsWith("*)",at)) { comment--; at+=2; }
      else if (source.startsWith("(*",at)) { comment++; at+=2; }
      else at++;
      continue;
    }
    lex.lastIndex = at;
    const raw = lex.exec(source)[0];
    const pos = at;
    at += raw.length;
    if (raw === "(*") { comment++; start = pos; continue; }
    if (/^\s/.test(raw)) continue;
    if (raw === '"') fail("Close the string with a double quote.", pos);
    const kind = /^[a-zA-Z$]/.test(raw) ? "id" : /^(\d|\.\d)/.test(raw) ? "num" :
      raw[0] === '"' ? "str" : "op";
    tokens.push({v:raw, kind, at:pos});
    if (tokens.length > 5000) fail("Split this calculation into shorter programs.",pos);
  }
  if (comment) fail("Close the comment with *).",start);
  tokens.push({v:"", kind:"end", at:source.length});
  let index = 0, depth = 0;
  const peek = () => tokens[index];
  const accept = v => peek().v === v && !!(++index);
  const need = v => { if (!accept(v)) fail("Expected “"+v+"” here.",peek().at); };
  function group(close) {
    const args = [];
    if (accept(close)) return args;
    do { args.push(expr(0)); } while (accept(","));
    need(close);
    return args;
  }
  const precedence = new Map(Object.entries({
    ";":1, "=":2, ":=":2, "//":3, "/.":4, "->":5, "||":6, "&&":7,
    "==":10, "!=":10, "<":10, ">":10, "<=":10, ">=":10, "+":20, "-":20,
    "*":30, "/":30, ".":35, "^":50
  }));
  const make = (op,args,at) => ({op,args,at});
  function expr(min) {
    if (++depth > 100) fail("Use fewer nested expressions.",peek().at);
    const t = peek();
    index++;
    let left;
    if (t.kind === "num") left = {...t, op:"number", v:Number(t.v.replace("*^","e"))};
    else if (t.kind === "str") left = {...t, op:"string", v:JSON.parse(t.v)};
    else if (t.kind === "id") left = {...t, op:"symbol"};
    else if (t.v === "{") left = make("list",group("}"),t.at);
    else if (t.v === "(") { left = expr(0); need(")"); }
    else if (["-", "+", "!"].includes(t.v)) left = make("unary"+t.v,[expr(40)],t.at);
    else fail(t.v ? "Expected a number, name or list here. Check “"+t.v+"”." :
      "Enter an expression, or finish the last one.",t.at);
    for (;;) {
      const next = peek();
      if (accept("[[")) {
        const parts = group("]");
        need("]");
        left = make("part",[left,...parts],next.at);
        continue;
      }
      if (accept("[")) {
        if (left.op !== "symbol") fail("Use a function name before [ ].",next.at);
        left = {...make("call",group("]"),left.at), v:left.v};
        continue;
      }
      const implied = next.kind === "id" || next.kind === "num" || next.v === "(" || next.v === "{";
      const op = implied ? "*" : next.v, p = precedence.get(op);
      if (!p || p < min) break;
      if (!implied) index++;
      if (op === ";" && ["","]",")","}",","].includes(peek().v)) {
        left = make(";",[left,make("null",[],next.at)],next.at);
        continue;
      }
      const right = expr(p + (["^","=",":=","->"].includes(op) ? 0 : 1));
      if (op === "//") {
        if (right.op !== "symbol") fail("Use a name after //, for example MatrixForm.",right.at);
        left = {...make("call",[left],next.at),v:right.v};
      } else left = make(op,[left,right],next.at);
    }
    depth--;
    return left;
  }
  const result = expr(0);
  if (peek().kind !== "end") fail("Unexpected “"+peek().v+"”. Check brackets and commas.",peek().at);
  return result;
}
