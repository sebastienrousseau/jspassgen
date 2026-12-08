// Copyright 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

import { expect } from "chai";
import { preparePasswordData } from "../../src/services/output-formatter.js";

// The --format (json, yaml, csv) output must report the entropy of the
// generation process, as the default output does, not an estimate from
// the characters that happen to appear in the result.
describe("output-formatter preparePasswordData entropy", function () {
  const EFF_BITS_PER_WORD = Math.log2(7776);

  it("reports diceware entropy from the word count", function () {
    const config = { type: "diceware", iteration: 6, separator: "-" };
    const [data] = preparePasswordData(
      ["cavalry-startup-linguist-suitcase-ecard-thirty"],
      config,
    );
    expect(data.entropy).to.equal(Math.round(6 * EFF_BITS_PER_WORD));
    expect(data.strength).to.equal("medium");
  });

  it("reports memorable entropy from the word count", function () {
    const config = { type: "memorable", iteration: 4, separator: "-" };
    const [data] = preparePasswordData(
      ["hamper-victory-operable-cube"],
      config,
    );
    expect(data.entropy).to.equal(Math.round(4 * EFF_BITS_PER_WORD));
    expect(data.strength).to.equal("medium");
  });

  it("gives the same entropy for every strong password of one config", function () {
    const config = { type: "strong", length: 32, iteration: 1, separator: "" };
    const [a, b] = preparePasswordData(
      ["DJ0aoyx6QoxB6gd6ca224fyqO5wuHrpX", "GRkMqdV5TMuXKgk+QVIEKSKS3Ir1kBOH"],
      config,
    );
    expect(a.entropy).to.equal(b.entropy);
  });

  it("falls back to the character estimate without a type", function () {
    const [data] = preparePasswordData(["abcdefgh"], {});
    expect(data.entropy).to.equal(Math.floor(8 * Math.log2(26)));
    expect(data.strength).to.equal("weak");
  });
});
