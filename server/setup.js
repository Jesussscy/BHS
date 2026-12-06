import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {db} from './db.js';
import {hashPassword,modules} from './security.js';
import {todayInBogota} from './validation.js';
const addDays=(value,days)=>{const [year,month,day]=value.split('-').map(Number);return new Date(Date.UTC(year,month-1,day+days)).toISOString().slice(0,10);};
try{
 const setupMode=process.argv[2]||'migrate';
 if(!['migrate','seed'].includes(setupMode)||process.argv.length>3)throw new Error('Modo inválido. Usa `migrate` o `seed`.');
 const seedMode=setupMode==='seed';
 if(seedMode&&process.env.NODE_ENV==='production')throw new Error('Seed deshabilitado en producción.');
 const demoPassword=process.env.DEMO_PASSWORD;
 if(seedMode&&(!demoPassword||demoPassword.length<12))throw new Error('Define DEMO_PASSWORD con al menos 12 caracteres.');
 const migrationClient=await db.connect();
 try{
  await migrationClient.query('BEGIN');
  await migrationClient.query('SELECT pg_advisory_xact_lock(48273619)');
  await migrationClient.query('CREATE TABLE IF NOT EXISTS schema_migrations(name text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())');
  await migrationClient.query('ALTER TABLE schema_migrations ADD COLUMN IF NOT EXISTS checksum text');
  // Admit numbered migrations with descriptive suffixes (e.g. 004_grade_constraints.sql).
  // Otherwise these files are silently skipped and the schema_migrations ledger looks complete.
  for(const name of (await readdir(new URL('./migrations/',import.meta.url))).filter(n=>/^\d+(?:_[a-z0-9_-]+)?\.sql$/i.test(n)).sort((a,b)=>Number(a.match(/^\d+/)[0])-Number(b.match(/^\d+/)[0])||a.localeCompare(b))){
   const sql=await readFile(new URL('./migrations/'+name,import.meta.url),'utf8');
   const checksum=createHash('sha256').update(sql.replace(/\r\n?/g,'\n')).digest('hex');
   const applied=(await migrationClient.query('SELECT checksum FROM schema_migrations WHERE name=$1',[name])).rows[0];
   if(applied){
    if(applied.checksum&&applied.checksum!==checksum)throw new Error(`La migración ${name} cambió después de aplicarse; restaura el archivo original y crea una migración nueva.`);
    if(!applied.checksum)await migrationClient.query('UPDATE schema_migrations SET checksum=$1 WHERE name=$2',[checksum,name]);
   }else{
    await migrationClient.query(sql);
    await migrationClient.query('INSERT INTO schema_migrations(name,checksum) VALUES($1,$2)',[name,checksum]);
   }
  }
  await migrationClient.query('COMMIT');
 }catch(e){await migrationClient.query('ROLLBACK');throw e;}finally{migrationClient.release();}
 if(seedMode){
  const c=await db.connect();try{await c.query('BEGIN');await c.query('SELECT pg_advisory_xact_lock(48273621)');
   const existingData=await c.query(`SELECT EXISTS (
    SELECT 1 FROM users UNION ALL SELECT 1 FROM students UNION ALL SELECT 1 FROM student_access
    UNION ALL SELECT 1 FROM records UNION ALL SELECT 1 FROM sessions UNION ALL SELECT 1 FROM audit
    UNION ALL SELECT 1 FROM receipts UNION ALL SELECT 1 FROM submissions UNION ALL SELECT 1 FROM login_attempts
   ) AS present`);
   if(existingData.rows[0].present)throw new Error('Seed requiere tablas de aplicación vacías; no se vincularán datos existentes con cuentas demo.');
   for(const role of ['admin','coordinacion','tesoreria','docente','docente','acudiente','acudiente','estudiante','estudiante','estudiante']){
    const index=(await c.query('SELECT count(*)::int n FROM users')).rows[0].n+1;
    await c.query('INSERT INTO users(email,name,role,password_hash) VALUES($1,$2,$3,$4)',[`${role}${index}@demo.invalid`,`Demo ${role} ${index}`,role,await hashPassword(demoPassword)]);
   }
   for(let i=1;i<=3;i++)await c.query('INSERT INTO students(name,grade,site,user_id) VALUES($1,$2,$3,$4)',[`Estudiante sintético ${i}`,i===3?'10':'9',i===3?'Sede demo B':'Sede demo A',i+7]);
   await c.query('INSERT INTO student_access VALUES(4,1),(4,2),(5,3),(6,1),(6,2),(7,3),(8,1),(9,2),(10,3)');
   const today=todayInBogota(),tomorrow=addDays(today,1);
   for(const module of modules.filter(module=>module!=='notas'))for(let id=1;id<=3;id++){
    const metadata=module==='tareas'?{subject:'Materia de demostración',due:tomorrow}:module==='asistencia'?{date:today,status:'presente'}:module==='pagos'?{amount:100000,currency:'COP',due:tomorrow,status:'pendiente'}:{};
    await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,1,$5)',[module,id,`${module} de ejemplo`,`Información sintética de ${module}. Sin validez académica.`,metadata]);
   }
   // Datos exclusivamente sintéticos para que se pueda explorar el gráfico del prototipo.
   const demoSubjects=['Matemáticas','Ciencias','Inglés'];
   for(let id=1;id<=3;id++)for(const [subjectIndex,subject] of demoSubjects.entries())for(let period=1;period<=4;period++){
    const score=Number((2+((id*7+subjectIndex*5+period*3)%31)/10).toFixed(1));
    await c.query('INSERT INTO records(module,student_id,title,detail,author_id,metadata) VALUES($1,$2,$3,$4,1,$5)',['notas',id,`Nota sintética · ${subject} · periodo ${period}`,'Dato sintético de demostración; no es una nota real.',{subject,period,score}]);
   }
   await c.query('COMMIT');console.log('Seed creado. Usuarios: admin1, coordinacion2, tesoreria3, docente4, docente5, acudiente6, acudiente7, estudiante8, estudiante9, estudiante10 @demo.invalid. Clave: DEMO_PASSWORD local.');
  }catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}
 }
 console.log('Migración aplicada.');
}catch(e){console.error(e.message);process.exitCode=1;}finally{await db.end();}
