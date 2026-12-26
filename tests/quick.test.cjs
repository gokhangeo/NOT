const test=require('node:test'),assert=require('node:assert/strict'),C=require('../core.js'),fs=require('node:fs');
test('quick entry preserves old notes and their full metadata, creates one record per writing session',()=>{
  const original=C.migrate(JSON.parse(fs.readFileSync(__dirname+'/../notes.json','utf8')));
  const state=JSON.parse(JSON.stringify(original));
  const id=C.writeQuickNote(state,null,'','Yeni not\nİkinci satır',new Date('2026-12-26T15:00:00Z'));
  assert.equal(state.notes.length,original.notes.length+1);
  assert.equal(state.notes[0].title,'Yeni not');assert.equal(state.notes[0].content,'İkinci satır');
  assert.equal(C.writeQuickNote(state,id,'Yeni not\nİkinci satır','Yeni not\nDüzenlenen açıklama'),id);
  assert.equal(state.notes.length,original.notes.length+1);
  assert.deepEqual(state.notes.filter(n=>n.id!==id),original.notes);
  assert.deepEqual(state.categories,original.categories);
  assert.deepEqual(state.settings,original.settings);
  assert.deepEqual(state.tombstones,original.tombstones);
  assert.equal(C.writeQuickNote(state,id,'Yeni not\nDüzenlenen açıklama','   '),null);
  assert.equal(state.notes.length,original.notes.length+1);
});
test('a concurrent change is preserved rather than overwritten by a quick session',()=>{
  const state=C.migrate([]),id=C.writeQuickNote(state,null,'','İlk metin');
  const old=state.notes.find(n=>n.id===id);old.title='Başka cihazda düzenlendi';old.pinned=true;
  const newId=C.writeQuickNote(state,id,'İlk metin','İlk metin güncellendi');
  assert.notEqual(newId,id);assert.equal(old.title,'Başka cihazda düzenlendi');assert.equal(old.pinned,true);
});
test('recent sorting preserves pinned notes above the latest updated notes',()=>{
  const notes=C.migrate([{id:'a',title:'A',updatedAt:'2026-12-25'},{id:'b',title:'B',updatedAt:'2026-12-26'},{id:'c',title:'C',pinned:true,updatedAt:'2026-11-26'}]).notes;
  assert.deepEqual(C.sortNotes(notes,'recent').map(n=>n.id),['c','b','a']);
});
