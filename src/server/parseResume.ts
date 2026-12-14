import type { Profile } from "../shared/types";

export type Suggestions = Partial<Record<Exclude<keyof Profile,"currency"|"frustration"|"searchStatus"|"rant">,string> & Pick<Profile,"currency">>;

export function parseResume(text: string, now = new Date()): Suggestions {
  const result: Suggestions = {};
  const lines = text.slice(0,30000).split(/[\n\r|•]+/).map(s=>s.replace(/^#+\s*/, "").trim()).filter(Boolean);
  const header = lines.slice(0,8);
  const name = text.match(/^ *(?:full )?name *[:=-] *([^\n|,]+)/im)?.[1] ?? header[0];
  const rolePattern = /\b(engineer|developer|designer|analyst|manager|architect|scientist|consultant|director|specialist|lead|intern|recruiter|accountant|administrator|writer|officer|programmer|executive)\b/i;
  if (name && /^[\p{L}.'’-]+(?: +[\p{L}.'’-]+){1,5}$/u.test(name) && !rolePattern.test(name) && !/resume|curriculum vitae|experience|profile/i.test(name))
    result.name = name.slice(0,60);

  const role = text.match(/(?:current )?(?:role|designation|job title) *[:=-] *([^\n|,]+)/i)?.[1] ??
    lines.find(s=>s.length<100 && rolePattern.test(s) && !/@\w|years? of|\b(?:seeking|aspiring)\b/i.test(s));
  if (role) result.role = role.split(/\s+(?:at|@|[-–—])\s+|,|\s+\(?\d{4}/i)[0]!.trim().slice(0,100);
  const city = text.match(/\b(?:city|location|based in)\b *[:=-]? *([^,\n|•]+)/i)?.[1] ??
    header.find(s=>/^[\p{L} .'-]+, *(?:[A-Z]{2}|India|United States|UK|Canada|Karnataka|Maharashtra|Telangana)\b/u.test(s))?.split(",")[0] ??
    header.join(" ").match(/\b(Bengaluru|Bangalore|Hyderabad|Mumbai|Delhi|Gurugram|Gurgaon|Noida|Kolkata|Chennai|Pune|Ahmedabad|London|New York|San Francisco)\b/i)?.[0];
  if (city) result.location = city.trim().slice(0,80);

  const years = text.match(/(?:total |professional )?experience *[:=-] *(\d+(?:\.\d+)?)\+? *years?/i)?.[1] ??
    text.match(/(\d+(?:\.\d+)?)\+? *years? (?:of )?(?:professional |work |industry )?experience/i)?.[1];
  const current = now.getFullYear()*12 + now.getMonth();
  const months = new Set<number>();
  const jobs = text.split(/^ *(?:education|certifications|projects) *:? *$/im)[0]!;
  for (const range of jobs.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[. ,'-]+(\d{4})\s*(?:[-–—]|to)\s*(?:(present|current|now|till date)|(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*[. ,'-]+(\d{4}))/gi)) {
    const month = (s:string)=>"janfebmaraprmayjunjulaugsepoctnovdec".indexOf(s.toLowerCase())/3;
    const start = Number(range[2])*12+month(range[1]!);
    const end = range[3] ? current : Number(range[5])*12+month(range[4]!)+1;
    if (start>current || current-start>600 || end>current+1) continue;
    if (range[3]) result.monthsAtCompany ??= String(current-start);
    for(let m=start;m<end;m++) months.add(m);
  }
  if (years && +years<=50) result.experienceYears = String(Math.round(+years*10)/10);
  else if (months.size) result.experienceYears = String(Math.round(months.size*10/12)/10);

  const tenure = text.match(/(?:months at (?:this |current )?company|current tenure) *[:=-] *(\d+)\b(?! *years?)/i)?.[1];
  if (tenure && +tenure<=600) result.monthsAtCompany = tenure;
  const notice = text.match(/notice period *[:=-]? *(immediate|\d+ *(?:days?|months?))/i)?.[1];
  if (notice) {
    const days = /immediate/i.test(notice)?0:parseInt(notice)*(/month/i.test(notice)?30:1);
    if (days<=180) result.noticeDays = String(days);
  }
  const hike = text.match(/last (?:hike|raise|increment) *[:=-]? *(\d+(?:\.\d)?) *%/i)?.[1];
  if (hike && +hike<=300) result.lastHikePct = hike;
  const pay = text.match(/current (?:ctc|package|salary) *[:=-]? *(₹|INR|USD|EUR|GBP|[$€£])? *([\d,]+(?:\.\d+)?) *(LPA|lakhs?|k)?\b/i);
  if (pay) {
    const unit = pay[1]?.toUpperCase();
    const currency = unit==="USD"||unit==="$"?"USD_K":unit==="GBP"||unit==="£"?"GBP_K":unit==="EUR"||unit==="€"?"EUR_K":"INR_LPA";
    const amount = Number(pay[2]!.replaceAll(",","")) / (pay[3]?1:currency==="INR_LPA"?100000:1000);
    if ((unit || /^l/i.test(pay[3]??"")) && amount>=0.1 && amount<=100000) {
      result.currentPackage = String(amount);
      result.currency = currency;
    }
  }
  return result;
}
