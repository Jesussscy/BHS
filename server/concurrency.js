export function createConcurrencyGate(limit,queueLimit,onOverflow){
 if(!Number.isInteger(limit)||limit<1||!Number.isInteger(queueLimit)||queueLimit<0||typeof onOverflow!=='function')throw new TypeError('Límites de concurrencia inválidos.');
 let active=0;
 const queue=[];
 return async function run(task){
  if(typeof task!=='function')throw new TypeError('La tarea debe ser una función.');
  if(active>=limit){
   if(queue.length>=queueLimit)throw onOverflow();
   await new Promise(resolve=>queue.push(resolve));
  }else active++;
  try{return await task();}
  finally{
   const next=queue.shift();
   if(next)next();
   else active--;
  }
 };
}
