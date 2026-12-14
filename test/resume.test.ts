import { expect, test } from "bun:test";
import { createApp } from "../src/server/app";
import { parseResume } from "../src/server/parseResume";

const sample = `Asha Rao
Senior Software Engineer | Bengaluru, India
Jan 2023 – Present
Jan 2021 - Mar 2023
Current CTC: ₹18 LPA
Last hike: 8%
Notice period: 30 days`;

test("merges overlapping employment and extracts explicit pay", () => {
  expect(parseResume(sample, new Date(2025,0,1))).toEqual({
    name:"Asha Rao", role:"Senior Software Engineer", location:"Bengaluru",
    monthsAtCompany:"24", experienceYears:"4", currency:"INR_LPA",
    currentPackage:"18", lastHikePct:"8", noticeDays:"30"
  });
});

test("does not infer compensation from target salary", () => {
  expect(parseResume("Expected CTC: 30 LPA")).toEqual({});
});

for (const upload of [false,true]) {
  test(upload ? "parse file" : "parse pasted text", async () => {
    const app = createApp({});
    const data = new FormData();
    if (upload) data.append("resume", new File([sample],"resume.txt"));
    else data.append("resumeText",sample);
    const response = await app.handle(new Request("http://localhost/api/resume",{method:"POST",body:data}));
    expect(await response.json()).toEqual(parseResume(sample));
  });
}

import { emptyForm, mergeSuggestions } from "../src/web/form";

test("resume replacement preserves edits and clears stale suggestions", () => {
  const fields = parseResume(sample);
  const reviewed = { ...mergeSuggestions(emptyForm, fields), name: "Ash", currentPackage: "24" };
  const next = mergeSuggestions(reviewed, { name:"Asha", currency:"USD_K", currentPackage:"120" }, fields);
  expect(next).toMatchObject({ name:"Ash", role:"", currentPackage:"24", currency:"INR_LPA" });
});
