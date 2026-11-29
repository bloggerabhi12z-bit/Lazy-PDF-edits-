/** Parse ordered, inclusive ranges without unbounded allocations. */
export function parsePageRanges(input:string,total:number):number[][] {
  if(!Number.isSafeInteger(total)||total<1)throw new Error("Invalid page count.");
  const groups=input.trim().split(",");
  if(groups.length>100)throw new Error("Use at most 100 ranges.");
  let count=0;
  return groups.map(group=>{
    const match=/^\s*(\d+)\s*(?:-\s*(\d+)\s*)?$/.exec(group);
    if(!match)throw new Error("Enter pages such as 1-3, 5, 8-10.");
    const start=Number(match[1]),end=Number(match[2]??match[1]);
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<1||end<start||end>total)throw new Error("Page range is outside the document.");
    count+=end-start+1;
    if(count>total*2||count>10000)throw new Error("Too many selected pages.");
    return Array.from({length:end-start+1},(_,i)=>start-1+i);
  });
}
