import {spawnSync} from 'node:child_process';

function localTestOrigin(value){
 try{
  const url=new URL(value);
  return url.protocol==='http:'&&['localhost','127.0.0.1'].includes(url.hostname)&&!url.username&&!url.password&&url.pathname==='/'&&!url.search&&!url.hash;
 }catch{return false;}
}

if(!localTestOrigin(process.env.BHS_TEST_ORIGIN))throw new Error('Define BHS_TEST_ORIGIN con el origen local exacto, por ejemplo http://localhost:3000.');
if(!process.env.DEMO_PASSWORD)throw new Error('Define DEMO_PASSWORD desde el archivo .env local de la demo.');

const result=spawnSync(process.execPath,['--test','server/integration.test.js'],{cwd:process.cwd(),env:process.env,stdio:'inherit'});
if(result.error)throw result.error;
process.exitCode=result.status??1;
