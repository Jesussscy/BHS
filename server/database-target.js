import {isIP} from 'node:net';

export function databaseTarget(url){
 const last=name=>url.searchParams.getAll(name).at(-1),host=(last('host')||decodeURIComponent(url.hostname.replace(/^\[|\]$/g,''))).toLowerCase(),database=url.pathname.length>1?decodeURI(url.pathname.slice(1)):'',rawPort=last('port')||url.port||'5432',parsedPort=Number.parseInt(rawPort,10),port=Number.isInteger(parsedPort)?String(parsedPort):rawPort;
 return JSON.stringify([host,port,database]);
}

export function databaseUser(url){
 return url.searchParams.getAll('user').at(-1)||decodeURIComponent(url.username);
}

export function isLoopbackDatabase(url){
 let host=(url.searchParams.getAll('host').at(-1)||decodeURIComponent(url.hostname.replace(/^\[|\]$/g,''))).toLowerCase();
 if(host.startsWith('::ffff:'))host=host.slice(7);
 return host==='localhost'||host==='::1'||(isIP(host)===4&&Number(host.split('.')[0])===127);
}
