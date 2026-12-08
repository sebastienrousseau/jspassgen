// Copyright © 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

import { exec } from "child_process";
import { expect, assert } from "chai";

// mocha() test
describe("Running mocha () ", function () {
  it("should run mocha", function () {
    expect(true).to.be.true;
  });
});

describe("PasswordGenerator Entry Point", () => {
  it("should run without errors", (done) => {
    exec("node index.js", (error, stdout, stderr) => {
      expect(error).to.be.null;
      expect(stderr).to.equal("");
      done();
    });
  });
});
