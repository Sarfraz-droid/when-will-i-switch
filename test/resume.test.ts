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

import type { Message } from "../src/server/harness/openrouter";

function reply(args:string): Message {
  return {role:"assistant",content:null,tool_calls:[{
    id:"profile", type:"function", function:{name:"submit_profile",arguments:args}
  }]};
}
const signal = new AbortController().signal;

test("invalid AI output retries once without guessing from the resume", async () => {
  let count = 0;
  const result = await parseResume(sample, async () => reply(count++ ? "{}" : "<html>"), signal);
  expect(result).toEqual({});
  expect(count).toBe(2);
});

test("rejects invalid fields and malformed output", async () => {
  for(const args of ['{"noticeDays":999}', '{"file":"bad"}', 'not json']){
    await expect(parseResume(sample,async()=>reply(args),signal)).rejects.toThrow("invalid profile");
  }
});

test("missing AI key does not trigger a local parser", async () => {
  const data = new FormData();
  data.append("resumeText",sample);
  const response = await createApp({}).handle(new Request("http://localhost/api/resume",{method:"POST",body:data}));
  expect(response.status).toBe(503);
});

for (const upload of [false,true]) {
  test(upload ? "parse file" : "parse pasted text", async () => {
    const app = createApp({complete:async(messages,tools,_,required)=>{
      expect(required).toBe("submit_profile");
      expect(messages[1]?.content).not.toContain("asha@example.com");
      return reply('{"name":"Asha","experienceYears":4,"currentPackage":18,"currency":"INR_LPA"}');
    }});
    const data = new FormData();
    if (upload) data.append("resume", new File([sample+" asha@example.com"],"resume.txt"));
    else data.append("resumeText",sample+" asha@example.com");
    const response = await app.handle(new Request("http://localhost/api/resume",{method:"POST",body:data}));
    expect(await response.json()).toEqual({name:"Asha",experienceYears:"4",currentPackage:"18",currency:"INR_LPA"});
  });
}

import { emptyForm, mergeSuggestions } from "../src/web/form";

test("resume replacement preserves edits and clears stale suggestions", () => {
  const fields = {name:"Asha",role:"Developer",currentPackage:"18",currency:"INR_LPA" as const};
  const reviewed = { ...mergeSuggestions(emptyForm, fields), name: "Ash", currentPackage: "24" };
  const next = mergeSuggestions(reviewed, { name:"Asha", currency:"USD_K", currentPackage:"120" }, fields);
  expect(next).toMatchObject({ name:"Ash", role:"", currentPackage:"24", currency:"INR_LPA" });
});

test("DOCX text reaches the AI extractor through the standalone Mammoth build", async () => {
  const app = createApp({ complete: async (messages) => {
    expect(messages[1]?.content).toContain("Sample Engineer");
    return reply('{"role":"Engineer"}');
  }});
  const data = new FormData();
  data.append("resume", Bun.file(import.meta.dir + "/fixtures/profile.docx"), "profile.docx");
  const response = await app.handle(new Request("http://localhost/api/resume", {method:"POST", body:data}));
  expect(await response.json()).toEqual({role:"Engineer"});
});
