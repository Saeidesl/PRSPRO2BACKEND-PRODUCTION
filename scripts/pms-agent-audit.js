'use strict';
// Read-only removal audit: ensure the retired procurement feature has no active backend footprint.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const forbiddenFiles=['ProcurementService.js','ProcurementRepository.js','MaterialPlanningService.js','ProcurementEventIntegrationService.js'];
const forbiddenTests=['tests/procurement-service.test.js','tests/material-planning.test.js','tests/procurement-event-integration.test.js'];
const scanFiles=[];
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory()){if(!['.git','node_modules'].includes(entry.name))walk(p);}else if(/\\.(js|html|json)$/.test(entry.name))scanFiles.push(p);}}
walk(root);
const checks=[];
for(const f of [...forbiddenFiles,...forbiddenTests])checks.push({id:'REMOVED-'+f,passed:!fs.existsSync(path.join(root,f)),description:f+' absent'});
const textFiles=scanFiles.filter(f=>!f.includes(path.join(root,'tests'))&&!f.includes(path.join(root,'scripts'))).map(f=>fs.readFileSync(f,'utf8'));
const activeReferences=textFiles.some(s=>/ProcurementEventIntegrationService|MaterialPlanningService|ProcurementService|\\/procurement\\//.test(s));
checks.push({id:'ACTIVE-REFERENCES',passed:!activeReferences,description:'No active backend runtime references to the retired feature'});
const report={agent:'PMS Backend Removal Audit',mode:'read-only deterministic checks',passed:checks.filter(x=>x.passed).length,total:checks.length,checks,findings:checks.filter(x=>!x.passed)};
console.log(JSON.stringify(report,null,2));if(report.findings.length)process.exitCode=1;
