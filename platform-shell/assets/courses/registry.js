/* Explicit, versioned course allowlist shared with the API. */
(function(root){
const courses=typeof module==='object'&&module.exports?[require('./angles-pilot-data'),require('./alevel-algebra-data')]:[root.KaizenAnglesPilotData,root.KaizenALevelAlgebraCourse];
const registry=Object.fromEntries(courses.map(c=>[c.id,c]));
if(typeof module==='object'&&module.exports)module.exports=registry;else root.KaizenPupilCourses=registry;
})(typeof window!=='undefined'?window:globalThis);
