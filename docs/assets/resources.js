// The site lives in docs/. Proofs and checkers live at the repository root.
const project = 'Hayashi-NakaHana/Common-Cuboid-Nets';
const repository = 'https://github.com/' + project;
const rawFiles = 'https://raw.githubusercontent.com/' + project + '/main/';
const atlasPath = 'data/atlas.json?v=5032-1';
const net5032Path = letter => 'print/Six-5032-'+letter+'.pdf';
const resources = [
  ['print/Common-Cuboid-Nets-22.pdf','22 格纸样与折痕','Print the 22-square net','A4 / PDF'],
  ['print/Common-Cuboid-Nets-Atlas.pdf','二至五重折痕图鉴','Crease atlas for two to five cuboids','A4 / PDF'],
  ...Array.from('ABCDEF',letter=>[net5032Path(letter),
    '5,032 格 · 纸样 '+letter+' 与六种折痕图',
    '5,032 squares · Net '+letter+' and six crease patterns','A3 / 7 pp.']),
  ['print/Six-Net-5038-A.pdf','5,038 格 · 纸样 A 完整展开图','5,038 squares · Net A','A3 / PDF'],
  ['print/Six-Creases-5038-A.pdf','5,038 格 · 纸样 A 的六种折痕图','5,038 squares · Six crease patterns for A','A3 / PDF'],
  ['print/Six-Net-5038-B.pdf','5,038 格 · 纸样 B 完整展开图','5,038 squares · Net B','A3 / PDF'],
  ['print/Six-Creases-5038-B.pdf','5,038 格 · 纸样 B 的六种折痕图','5,038 squares · Six crease patterns for B','A3 / PDF'],
  ['print/Six-Net-5668.pdf','5,668 格完整展开图','The complete 5,668-square net','A3 / PDF'],
  ['print/Six-Creases-5668.pdf','5,668 格的六种折痕图','Six crease patterns for 5,668 squares','A3 / PDF'],
  ['proofs/Six-Seams-5668.pdf','英文论文 · 5,668 格构造与指定接缝下的面积下界','A common net for six cuboids · 5,668 squares','6 pp. / PDF'],
  [atlasPath,'33 张纸样、折痕及 159 种折法','33 nets, crease patterns and 159 folding orders','JSON'],
  ['verify/verify_atlas.py','核验图鉴与折叠过程','Check the atlas and folding paths','Python 3'],
  ['verify/verify_5668.py','独立核验 5,668 格构造及五对接缝','Check the 5,668-square net and five seam pairs','Python 3'],
  ['verify/test_atlas.py','验证器测试','Run the verifier tests','Python 3'],
  ['print/Six-Net-7918.pdf','历史纸样 · 7,918 格完整展开图','Earlier net of 7,918 squares','A3 / PDF'],
  ['print/Six-Creases-7918.pdf','历史纸样 · 7,918 格的六种折痕图','Six crease patterns for 7,918 squares','A3 / PDF'],
  ['print/Six-Net-19438.pdf','历史纸样 · 19,438 格完整展开图','Earlier net of 19,438 squares','A3 / PDF'],
  ['print/Six-Creases-19438.pdf','历史纸样 · 19,438 格的六种折痕图','Six crease patterns for 19,438 squares','A3 / PDF']
].map(([path,zh,en,type])=>{
  const remote=/^(proofs|verify)\//.test(path);
  return {file:path.split('/').pop().split('?')[0],path,zh,en,type,remote,src:remote?rawFiles+path:path};
});

// Cross-origin links do not always honour the HTML download attribute.
async function downloadFromRepo(event) {
  const link=event.target.closest('a[data-res]');
  if(!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  const item=resources[Number(link.dataset.res)];
  if(!item.remote) return;
  event.preventDefault();
  if(link.getAttribute('aria-busy')==='true') return;
  link.setAttribute('aria-busy','true');
  try {
    const reply=await fetch(item.src,{signal:AbortSignal.timeout(18000)});
    if(!reply.ok) throw new Error('HTTP '+reply.status);
    const file=await reply.blob();
    if(!file.size || file.type.includes('text/html')) throw new Error('Unexpected download');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);
    a.download=item.file;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  } catch {
    location.assign(repository+'/blob/main/'+item.path);
  } finally {
    link.removeAttribute('aria-busy');
  }
}

async function showNotices() {
  const text=document.getElementById('notices');
  if(text.dataset.ready) return;
  const files=['Euler-Math.txt','README-TeX-Gyre-Pagella.txt','MANIFEST-TeX-Gyre-Pagella.txt',
    'GUST-FONT-LICENSE.txt','Serif.txt','SansR.txt','OFL.txt','zhi.txt','IPA.md'];
  text.textContent='…';
  try {
    const values=await Promise.all(files.map(async name=>{
      const r=await fetch('fonts/'+name);
      if(!r.ok) throw new Error(name);
      return r.text();
    }));
    text.textContent=values.join('\n\n');
    text.dataset.ready='1';
  } catch {
    text.textContent='';
    for(const file of files) {
      const a=document.createElement('a');
      a.href='fonts/'+file;
      a.textContent=file;
      text.append(a,'\n');
    }
  }
}
