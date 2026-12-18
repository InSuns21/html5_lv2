// Prism is used only as a tokenizer. Never parse its HTML output or execute source.
const languages=Object.freeze({js:'javascript',javascript:'javascript',html:'markup',markup:'markup',xml:'markup',svg:'markup',css:'css'});
export function normalizeLanguage(language){
 const key=String(language??'').trim().toLowerCase();
 return Object.hasOwn(languages,key)?languages[key]:null;
}
// Questions predate explicit language metadata. Prefer unambiguous HTML or JS context.
export function inferQuestionLanguage(source,context=''){
 if(/^\s*(?:<!doctype\b|<!--|<\/?[a-z][\w:-]*(?:\s|\/?>))/i.test(source))return 'html';
 if(/\b(?:classic script|javascript|strict mode|module script|worker)\b/i.test(context)||/\b(?:const|let|var|function|console\.log)\b|=>/.test(source))return 'js';
 return null;
}
export function tokenizeCode(source,language,prism=globalThis.Prism){
 const grammarName=normalizeLanguage(language);
 // Avoid unbounded work and preserve readable text when the library/grammar is absent.
 if(!grammarName||source.length>50000||!prism?.languages?.[grammarName])return [source];
 try{return prism.tokenize(source,prism.languages[grammarName]);}
 catch{return [source];}
}
function appendToken(parent,token){
 if(typeof token==='string'){parent.append(document.createTextNode(token));return;}
 if(Array.isArray(token)){for(const item of token)appendToken(parent,item);return;}
 const span=document.createElement('span');
 const aliases=Array.isArray(token.alias)?token.alias:[token.alias];
 for(const name of [token.type,...aliases]){
  if(typeof name==='string'&&/^[a-z][a-z0-9-]*$/i.test(name))span.classList.add('tok-'+name);
 }
 appendToken(span,token.content);parent.append(span);
}
export function codeElement(source,language){
 const code=document.createElement('code');
 code.className='syntax-code';
 const grammar=normalizeLanguage(language);
 if(grammar)code.dataset.language=grammar;
 try{appendToken(code,tokenizeCode(source,language));}
 catch{code.textContent=source;}
 // Preserve all text, including whitespace and HTML-like strings, even on tokenizer failure.
 if(code.textContent!==source)code.textContent=source;
 return code;
}
