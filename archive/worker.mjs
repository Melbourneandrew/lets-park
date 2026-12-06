const headers={
 'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'none'; base-uri 'none'; object-src 'none'",
 'Permissions-Policy':'geolocation=(), payment=(), camera=(), microphone=()',
 'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Robots-Tag':'noindex, follow'
};
export default {async fetch(req,env){
 let response;
 const url=new URL(req.url);
 if(!['GET','HEAD'].includes(req.method)) response=new Response('Read-only archive',{status:405,headers:{Allow:'GET, HEAD'}});
 else if(/^\/api(?:\/|$)/i.test(url.pathname)) response=new Response(req.method==='HEAD'?null:'The live parking API has been retired.',{status:410});
 else response=await env.ASSETS.fetch(req);
 const out=new Response(response.body,response);
 // Preserve the archived HTML on proxied custom domains, including zones with automatic analytics.
 if(out.headers.get('content-type')?.startsWith('text/html')) out.headers.set('Cache-Control','public, max-age=0, must-revalidate, no-transform');
 for(const [k,v] of Object.entries(headers))out.headers.set(k,v);
 return out;
}};
