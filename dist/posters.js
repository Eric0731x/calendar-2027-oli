// Original artwork is indexed by MMDD. A month cover uses DD = 00.
window.ARTIST_POSTERS = Object.fromEntries(window.PRINTS.map(([key])=>{
 const m=key.slice(0,2),d=key.slice(2);
 const path=d==='00' ? 'monthly/2027-'+m+'.jpg' : 'daily/'+m+'/2027-'+m+'-'+d+'.jpg';
 return [key,'posters/'+path];
}));
