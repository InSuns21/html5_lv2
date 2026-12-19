import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const doc=JSON.parse(readFileSync(new URL('../../content/reference/2.1.1.json',import.meta.url),'utf8'));
const items=doc.sections.flatMap(s=>s.items);
const code=id=>items.find(i=>i.id==='REF-2.1.1-'+id).example.code;
const outputs={
  "variable": [
    "string"
  ],
  "primitive": [
    "1 2"
  ],
  "object": [
    "2 true false"
  ],
  "interface": [
    "function object"
  ],
  "property": [
    "1 2 undefined"
  ],
  "infinity": [
    "Infinity -Infinity Infinity"
  ],
  "nan": [
    "number false true"
  ],
  "max-value": [
    "true true"
  ],
  "min-value": [
    "true true"
  ],
  "null": [
    "object false true"
  ],
  "undefined": [
    "undefined undefined undefined"
  ],
  "arithmetic": [
    "12 4 1 8 -1"
  ],
  "assignment": [
    "1 3 3"
  ],
  "equal": [
    "true true true"
  ],
  "strict-equal": [
    "false true false"
  ],
  "not-equal": [
    "false false"
  ],
  "strict-not-equal": [
    "true true"
  ],
  "gt": [
    "true false false"
  ],
  "lt": [
    "true false"
  ],
  "ge": [
    "true false"
  ],
  "le": [
    "true false"
  ],
  "in": [
    "true true false"
  ],
  "instanceof": [
    "true true false"
  ],
  "logical": [
    "7 0 3 true"
  ],
  "bitwise": [
    "1 7 6 -1 4294967295 1"
  ],
  "typeof": [
    "object object function undefined"
  ],
  "new": [
    "4 true"
  ],
  "delete": [
    "true false true"
  ],
  "void": [
    "undefined 3"
  ],
  "if": [
    "no"
  ],
  "switch": [
    "num",
    "next"
  ],
  "break": [
    "0",
    "1"
  ],
  "continue": [
    "0",
    "1",
    "3"
  ],
  "while": [
    "0",
    "1"
  ],
  "do-while": [
    "1"
  ],
  "for": [
    "6"
  ],
  "for-in": [
    "b",
    "b",
    "a"
  ],
  "for-of": [
    "10",
    "20"
  ],
  "throw": [
    "bad"
  ],
  "try-catch": [
    "finally",
    "1"
  ],
  "array": [
    "3 false 1 3"
  ],
  "array-is-array": [
    "true false"
  ],
  "array-length": [
    "1 undefined",
    "false"
  ],
  "sparse": [
    "2 false true",
    ",1"
  ],
  "multidimensional": [
    "1"
  ],
  "array-push": [
    "3 1,2,3"
  ],
  "array-pop": [
    "2 1"
  ],
  "boolean": [
    "true false true"
  ],
  "date": [
    "1970-01-01T00:00:00.000Z 0"
  ],
  "date-gettime": [
    "1000 true"
  ],
  "error": [
    "Error bad true"
  ],
  "json": [
    "object 1"
  ],
  "json-parse": [
    "2",
    "SyntaxError"
  ],
  "json-stringify": [
    "{\"b\":2} [null,null]"
  ],
  "math": [
    "-2 -1 -1"
  ],
  "math-floor": [
    "1 -2"
  ],
  "math-ceil": [
    "2 -1"
  ],
  "math-round": [
    "2 -1"
  ],
  "number": [
    "12 NaN 0 0"
  ],
  "number-isnan": [
    "true false"
  ],
  "number-isfinite": [
    "false true false"
  ],
  "object-constructor": [
    "true object object"
  ],
  "regexp": [
    "true false"
  ],
  "regexp-test": [
    "true 1 false 0"
  ],
  "regexp-exec": [
    "ab a 1"
  ],
  "string": [
    "3 null object"
  ],
  "string-indexof": [
    "4 -1"
  ],
  "string-slice": [
    "bc ef"
  ],
  "decode-uri": [
    "a b%2F"
  ],
  "decode-uri-component": [
    "a b/"
  ],
  "encode-uri": [
    "https://x.test/a%20b?x=1&y=2"
  ],
  "encode-uri-component": [
    "a%26b%3Dc"
  ],
  "escape": [
    "%u3042"
  ],
  "unescape": [
    "あ"
  ],
  "eval": [
    "5 7"
  ],
  "isfinite": [
    "true false false"
  ],
  "isnan": [
    "true false false"
  ],
  "parsefloat": [
    "3.5 NaN 0"
  ],
  "parseint": [
    "12 16 5 3"
  ],
  "function-declaration": [
    "4"
  ],
  "function-expression": [
    "6"
  ],
  "function-constructor": [
    "undefined 3"
  ],
  "scope": [
    "2",
    "1"
  ],
  "scope-chain": [
    "inner"
  ],
  "global-object": [
    "object true"
  ],
  "closure": [
    "1 2 1"
  ],
  "strict": [
    "true",
    "ReferenceError"
  ],
  "with": [
    "2",
    "SyntaxError"
  ],
  "prototype": [
    "4 true"
  ],
  "object-prototype": [
    "true true"
  ],
  "object-get-prototype": [
    "true"
  ],
  "object-create": [
    "true undefined"
  ],
  "has-own": [
    "false true"
  ],
  "descriptor": [
    "0 false"
  ],
  "this": [
    "2 4"
  ],
  "call": [
    "9"
  ],
  "apply": [
    "5"
  ],
  "bind": [
    "6"
  ]
};
test('JavaScript dictionary search, keyboard anchor, theme and public route',async({page})=>{
 await page.goto('/#references');await page.locator('#catalog-search').fill('Function.prototype.call');
 const result=page.locator('#results').getByRole('link',{name:'Function.prototype.call()',exact:true});await expect(result).toHaveCount(1);await result.focus();await page.keyboard.press('Enter');
 const item=page.locator('[id="REF-2.1.1-call"]');await expect(item.getByRole('heading',{level:3})).toBeFocused();await expect(item.locator('pre code').last()).toHaveText(code('call'));
 for(const s of doc.sections){await page.goto('/#ref-2.1.1/'+s.id);await expect(page.locator('[id="'+s.id+'"]').getByRole('heading',{level:2})).toBeFocused();}
 for(const scheme of ['light','dark']){await page.emulateMedia({colorScheme:scheme});for(const width of [360,1280]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}}
 await page.goto('http://127.0.0.1:4174/html5_lv2/#ref-2.1.1/REF-2.1.1-call');await expect(page.locator('[id="REF-2.1.1-call"]').getByRole('heading',{level:3})).toBeFocused();
});
test('all grammar minimal examples in independent Chromium scripts',async({page})=>{
 await page.goto('about:blank');
 expect(Object.keys(outputs).sort()).toEqual(items.filter(i=>i.example).map(i=>i.id.replace('REF-2.1.1-','')).sort());
 for(const [id,expected] of Object.entries(outputs)){
  const actual=await page.evaluate(source=>{const logs=[];new Function('console',source)({log:(...args)=>logs.push(args.map(String).join(' '))});return logs;},code(id));
  expect(actual,id).toEqual(expected);
 }
});
