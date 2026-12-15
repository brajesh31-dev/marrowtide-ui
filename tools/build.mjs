import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
const dirs=['pressure-lens','lantern-shutter','drift-trim'];
await rm('dist',{recursive:true,force:true});
await mkdir('dist');
for(const file of ['index.html','gallery.css','marrowtide-ui.js','LICENSE','llm.txt','llms.txt','ACCESSIBILITY.md','README.md','RELEASE.md','NOTICE','CONTRIBUTING.md','SECURITY.md','SUPPORT.md','CHANGELOG.md'])await copyFile(file,'dist/'+file);
await mkdir('dist/assets');
await copyFile('assets/research-dive.svg','dist/assets/research-dive.svg');
await mkdir('dist/docs');
for(const guide of ['ARCHITECTURE.md','QUICKSTART.md'])await copyFile('docs/'+guide,'dist/docs/'+guide);
await writeFile('dist/.nojekyll','');
const sha=process.env.GITHUB_SHA??null;
if(sha!==null && !/^[0-9a-f]{40}$/.test(sha))throw new Error('Invalid GITHUB_SHA');
await writeFile('dist/version.json',JSON.stringify({version:'1.0.0',sha})+'\n');
for(const slug of dirs){
  await mkdir('dist/'+slug);
  for(const file of ['index.html','README.md',slug+'.js'])await copyFile(slug+'/'+file,'dist/'+slug+'/'+file);
}
