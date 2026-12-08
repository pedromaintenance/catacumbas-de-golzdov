'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
test('P6G release: canonical public URL enables all approved profile flags and preserves unrelated parameters',async()=>{
 const {releaseUrl,RELEASE_PROFILE}=await import('../phaser-src/src/release-profile.js');
 const base='https://example.test/catacumbas-de-golzdov/phaser/';
 for(const suffix of ['', 'index.html','?renderer=canvas#map']){
  const u=new URL(releaseUrl(base+suffix));for(const [k,v] of Object.entries(RELEASE_PROFILE))assert.equal(u.searchParams.get(k),v);
  if(suffix.includes('renderer')){assert.equal(u.searchParams.get('renderer'),'canvas');assert.equal(u.hash,'#map');}
  assert.equal(releaseUrl(u.href),u.href);
 }
 for(const href of [base+'?authored=14',base+'?release=legacy','https://example.test/catacumbas-de-golzdov/','http://localhost:4173/','https://example.test/playtest-ui1/'])assert.equal(releaseUrl(href),href);
 assert.equal(new URL(releaseUrl(base+'?ui=0')).searchParams.get('ui'),'0');
});
test('P6G release: changing the URL does not read, write or migrate saves',async()=>{
 const {applyReleaseProfile}=await import('../phaser-src/src/release-profile.js');
 const state={keep:true},win={location:{href:'https://example.test/phaser/'},history:{state,replaceState:(s,title,url)=>{assert.equal(s,state);win.location.href=url;}}};
 Object.defineProperty(win,'localStorage',{get(){throw Error('Save must not be accessed');}});
 applyReleaseProfile(win);assert.match(win.location.href,/authored=18/);
});
