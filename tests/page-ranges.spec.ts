import {test,expect} from "@playwright/test";
import {parsePageRanges} from "../src/lib/page-ranges";
test("valid page ranges preserve order",()=>{expect(parsePageRanges("3, 1-2",4)).toEqual([[2],[0,1]]);});
test("invalid ranges are rejected",()=>{for(const value of ["0","3-1","1-5","1.5","1,,2","999999999999999999"])expect(()=>parsePageRanges(value,4)).toThrow();});
