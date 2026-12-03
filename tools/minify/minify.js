// Verdichtet ein Skript (Kommentare raus, kürzere Namen). Aufruf: node minify.js <ein> <aus>
const {minify} = require("terser");
const fs = require("fs");
(async () => {
  const code = fs.readFileSync(process.argv[2], "utf8");
  const out = await minify(code, {
    ecma: 2020, compress: {passes: 1, drop_debugger: true}, mangle: {toplevel: false},
    format: {comments: false, ascii_only: false}
  });
  fs.writeFileSync(process.argv[3], out.code);
})().catch(e => { console.error(e.message); process.exit(1); });
