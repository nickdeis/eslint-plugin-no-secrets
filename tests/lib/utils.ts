import assert from "node:assert";
import { shannonEntropy } from "../../src/utils";

/**
 * The original implementation (one `split()` per char of the charset), used as a reference
 */
const CHARSET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+=!|*^@~`$%+?\"'_<>".split(
    "",
  );
function referenceShannonEntropy(str: string) {
  if (!str) return 0;
  let entropy = 0;
  const len = str.length;
  for (let i = 0; i < CHARSET.length; ++i) {
    const ratio = (str.split(CHARSET[i]).length - 1) / len;
    if (ratio > 0) entropy += -(ratio * (Math.log(ratio) / Math.log(2)));
  }
  return entropy;
}

const STRINGS = [
  "",
  "a",
  "aaaa",
  "ZWVTjPQSdhwRgl204Hc51YCsritMIzn8B=/p9UyeX7xu6KkAGqfm3FJ+oObLDNEva",
  // `+` is twice in the charset
  "a+b+c++",
  // chars out of the charset, including non-ASCII ones
  "hey-it-s-a-css-class/not.a.secret {}[]()\\ \t\n",
  "Ünïcödé 🔑 €uro ±",
  "AAAAAAAAAAAAAAAAAAAAAMLheAAAAAAA0%2BuSeid%2BULvsea4JtiGRiSDSJSI%3DEUifiRBkKG5E2XzMDjRfl76ZC9Ub0wnz4XsNiRVBChTYbJcE3F",
];

for (const str of STRINGS) {
  // the same value, not only an approximation: the tolerance is compared to it
  assert.strictEqual(
    shannonEntropy(str),
    referenceShannonEntropy(str),
    `entropy of ${JSON.stringify(str)}`,
  );
}
// the counts of a computation don't leak into the next one
assert.strictEqual(shannonEntropy("abcd"), shannonEntropy("abcd"));
