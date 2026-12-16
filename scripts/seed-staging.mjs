// Deterministic bulk input only. No credentials, remote calls or deletes.
const rows = [];
for (const section of ['gallery','programs','publications','jyotish-consultation']) {
  for (let i=0;i<32;i++) {
    const id = 'fixture-'+String(i).padStart(3,'0');
    const title = section+' '+id;
    const photo = '/images/about-spiritual.webp';
    const value = {id,title,description:'Test only',...({
      gallery:{category:'Test',src:photo,summary:title,focus:'center'},
      programs:{shortTitle:title,status:i%2?'live':'past',thumbnail:photo,videoUrl:'https://www.youtube.com/'},
      publications:{category:'Test',cover:photo},
      'jyotish-consultation':{icon:'Heart'}
    })[section]};
    rows.push({key:section+'/'+id+'.json',value:JSON.stringify(i===31?{__deleted:true}:value)});
  }
}
console.log(JSON.stringify(rows));
