/* Question bank, quiz engine with feedback, and progress kept in the reader's browser (Quarto edition) */
window.FE=(function(){
  var B=window.FE_BANK||{mcq:'',fc:'',titles:{},pages:{},ch:[]};
  var KEY='fe-progress',P={can:{},quiz:{},test:null},subs=[];
  try{var s0=JSON.parse(localStorage.getItem(KEY)||'{}');if(s0&&typeof s0==='object'){P.can=s0.can||{};P.quiz=s0.quiz||{};P.test=s0.test||null}}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(P))}catch(e){}subs.forEach(function(f){try{f()}catch(e){}})}
  function shuffle(a){for(var k=a.length-1;k>0;k--){var j=Math.floor(Math.random()*(k+1));var t=a[k];a[k]=a[j];a[j]=t}return a}
  function typeset(n){if(window.MathJax&&MathJax.typesetPromise){MathJax.typesetPromise([n]).catch(function(){})}}
  /* chapter|name|question|4 options|index of the right one|explanation|section id|why each option is wrong (4 fields, empty for the right one) */
  var Q=B.mcq.trim().split('\n').filter(function(l){return l.trim()}).map(function(l,i){var p=l.split('|');return {id:i,ch:p[0],name:p[1],q:p[2],opts:[p[3],p[4],p[5],p[6]],ans:+p[7],expl:p[8],sec:p[9]||'',fb:[p[10]||'',p[11]||'',p[12]||'',p[13]||'']}});
  var T=B.titles;
  function href(id){var pg=B.pages[id];if(!pg)return null;return (document.getElementById(id)?'':pg)+'#'+id}
  function link(q){var id=q.sec||(q.ch==='0'?'history':'ch'+q.ch),h=href(id);if(!h)return '';
    return '<a class="reread" href="'+h+'">Reread: '+(T[id]||('Chapter '+q.ch))+' →</a>'}
  function makeQuiz(o){
    var round=[],i=0,score=0,answered=false;
    function similar(q){var inR={};round.forEach(function(x){inR[x.id]=1});
      var c=Q.filter(function(x){return x.ch===q.ch&&!inR[x.id]});if(!c.length)return null;
      var same=c.filter(function(x){return q.sec&&x.sec===q.sec});return shuffle(same.length?same:c)[0]}
    function done(){
      var n=round.length;if(o.tEl)o.tEl.textContent='';
      o.qEl.innerHTML='Round finished: <strong>'+score+' / '+n+'</strong>. '+(score===n?'Perfect.':score>=n*0.7?'Good: reread the sections of the ones you missed.':'Worth another pass through the chapter, then a new round.');
      o.oEl.innerHTML='';o.eEl.className='expl hidden';o.sEl.textContent='';
      var k=o.key?o.key():null;
      if(k!==null&&n>0){var r=P.quiz[k]||{n:0,best:0,of:0};r.n++;if(!r.of||score/n>r.best/r.of||(score/n===r.best/r.of&&n>r.of)){r.best=score;r.of=n}r.last=score+' / '+n;P.quiz[k]=r;save()}
    }
    function show(){
      if(i>=round.length){done();return}
      var q=round[i];answered=false;o.root.setAttribute('data-qid',q.id);
      if(o.tEl)o.tEl.textContent=o.tag(q,i,round.length);
      o.qEl.innerHTML=(o.head?o.head(q,i,round.length):'')+(q._retry?'<span class="retry">Similar question · second try</span><br>':q._again?'<span class="retry">Second try</span><br>':'')+q.q;
      var order=shuffle([0,1,2,3]);o.oEl.innerHTML='';
      order.forEach(function(k){var b=document.createElement('button');b.type='button';b.className='opt';b.innerHTML=q.opts[k];
        b.addEventListener('click',function(){if(answered)return;answered=true;var ok=k===q.ans;if(ok)score++;b.classList.add(ok?'right':'wrong');
          Array.prototype.forEach.call(o.oEl.children,function(c,idx){c.disabled=true;if(order[idx]===q.ans)c.classList.add('right')});
          var h=ok?'<strong>Correct.</strong> '+q.expl:'<strong>Not quite.</strong>'+(q.fb[k]?'<span class="whynot"><em>Why not your answer:</em> '+q.fb[k]+'</span>':' ')+'<span class="whyyes"><em>The right answer:</em> '+q.expl+'</span>';
          o.eEl.innerHTML=h+link(q);
          if(!ok){var s=similar(q),sb=null;
            if(s){sb=document.createElement('button');sb.textContent='Try a similar question';
              sb.addEventListener('click',function(){var c={},z;for(z in s)c[z]=s[z];c._retry=1;round.splice(i+1,0,c);i++;show()})}
            else if(!q._again){sb=document.createElement('button');sb.textContent='Try this question again at the end of the round';
              sb.addEventListener('click',function(){var c={},z;for(z in q)c[z]=q[z];c._again=1;round.push(c);sb.disabled=true;sb.textContent='Added to the end of the round'})}
            if(sb){sb.type='button';sb.className='simbtn';var w=document.createElement('div');w.className='gbar';w.style.marginTop='.6rem';w.appendChild(sb);o.eEl.appendChild(w)}}
          o.eEl.className='expl';o.sEl.textContent='Score: '+score+' / '+(i+1);typeset(o.root)});
        o.oEl.appendChild(b)});
      o.eEl.className='expl hidden';o.sEl.textContent='Score: '+score+' / '+i;typeset(o.root);
    }
    function newRound(){var pool=o.pool();if(!pool.length){o.qEl.innerHTML='No questions for this chapter yet.';o.oEl.innerHTML='';o.sEl.textContent='';return}
      round=shuffle(pool.slice()).slice(0,o.size);i=0;score=0;show()}
    o.nextBtn.addEventListener('click',function(){if(i<round.length){i++;show()}});
    return {newRound:newRound};
  }
  /* ---------- prompt for an AI assistant: rules + text of this page + question ---------- */
  function chapterText(){
    var sec=document.getElementById('quarto-document-content');if(!sec)return '';var items=[];
    try{if(window.MathJax&&MathJax.startup&&MathJax.startup.document&&MathJax.startup.document.getMathItemsWithin){items=MathJax.startup.document.getMathItemsWithin(sec)||[];items.forEach(function(it,i){if(it.typesetRoot&&it.typesetRoot.setAttribute)it.typesetRoot.setAttribute('data-hxm',i)})}}catch(e){items=[]}
    var c=sec.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll('[data-hxm]'),function(el){var it=items[+el.getAttribute('data-hxm')];var t=(it&&it.math)?(it.display?' \\[ '+it.math+' \\] ':' \\( '+it.math+' \\) '):' ';el.replaceWith(document.createTextNode(t))});
    Array.prototype.forEach.call(c.querySelectorAll('script,style,img,svg,mjx-container,.askai,.game,.goals,nav,.quarto-title-breadcrumbs'),function(el){el.remove()});
    Array.prototype.forEach.call(c.querySelectorAll('td,th'),function(el){el.appendChild(document.createTextNode(' | '))});
    Array.prototype.forEach.call(c.querySelectorAll('p,li,h1,h2,h3,h4,tr,pre,div'),function(el){el.appendChild(document.createTextNode('\n'))});
    var t=c.textContent.replace(/[ \t]+/g,' ').replace(/\n\s*\n+/g,'\n').trim();return t.length>60000?t.slice(0,60000):t}
  function copyText(t){if(navigator.clipboard&&navigator.clipboard.writeText)return navigator.clipboard.writeText(t);
    return new Promise(function(res,rej){var a=document.createElement('textarea');a.value=t;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}document.body.removeChild(a);ok?res():rej()})}
  /* ---------- progress ---------- */
  function canStats(c){var k=0,i;for(i=0;i<c.can;i++)if(P.can[c.n+'-'+i])k++;return [k,c.can]}
  function cards(){var out={},known={};try{known=JSON.parse(localStorage.getItem('fe-flashcards')||'{}')||{}}catch(e){}
    B.fc.trim().split('\n').filter(function(l){return l.trim()}).forEach(function(l,i){var ch=l.split('|')[0];out[ch]=out[ch]||[0,0];out[ch][1]++;if(known[i])out[ch][0]++});return out}
  function bar(k,n){return '<span class="pbar"><i style="width:'+(n?Math.round(100*k/n):0)+'%"></i></span>'}
  function sideLink(page){var a=document.querySelectorAll('#quarto-sidebar a.sidebar-link'),i;for(i=0;i<a.length;i++){if((a[i].getAttribute('href')||'').split('#')[0].replace(/^\.\//,'')===page)return a[i]}return null}
  function render(){
    var fc=cards(),tk=0,tn=0,qd=0,fk=0,fn=0,rows='';
    B.ch.forEach(function(c){var s=canStats(c),q=P.quiz[c.n],f=fc[c.n]||[0,0];tk+=s[0];tn+=s[1];if(q)qd++;fk+=f[0];fn+=f[1];
      var a=sideLink(c.page);
      if(a){var pg=a.querySelector('.pg');if(!pg){pg=document.createElement('span');pg.className='pg';a.appendChild(pg)}pg.textContent=s[1]&&s[0]===s[1]?'✓':(s[0]?s[0]+'/'+s[1]:'')}
      var g=document.getElementById('ch'+c.n+'-gstat');if(g)g.textContent=s[0]+' of '+s[1]+' ticked'+(q?' · best quick quiz '+q.best+' / '+q.of:'');
      rows+='<tr><td><a href="'+c.page+'">'+c.n+' · '+c.title.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</a></td><td class="num">'+s[0]+' / '+s[1]+' '+bar(s[0],s[1])+'</td><td class="num">'+(q?q.best+' / '+q.of+' <span class="pgm">('+q.n+(q.n>1?' rounds':' round')+')</span>':'—')+'</td><td class="num">'+(f[1]?f[0]+' / '+f[1]:'—')+'</td></tr>'});
    var body=document.getElementById('pg-body');if(!body)return;
    var t=P.test,LEV=['','Warm-up','Core','Apply','Challenge'];
    body.innerHTML='<div class="box key"><div class="lbl">Where you stand</div><p>Checklist: <strong>'+tk+' of '+tn+'</strong> items ticked '+bar(tk,tn)+'</p><p>Quick quizzes: a round finished in <strong>'+qd+' of '+B.ch.length+'</strong> chapters · Flashcards marked "got it": <strong>'+fk+' of '+fn+'</strong></p><p>Final review test: '+(t?'last run on '+t.date+', '+t.ok+' of '+t.n+' activities correct, '+t.pts+' points, level reached: '+LEV[t.band]+'.':'not taken yet. <a href="finaltest.html">Open the test</a>.')+'</p></div>'+
      '<div class="tw"><table><tr><th>Chapter</th><th>Checklist</th><th>Best quick quiz</th><th>Flashcards</th></tr>'+rows+'</table></div>';
  }
  function init(){
    Array.prototype.forEach.call(document.querySelectorAll('input[data-can]'),function(cb){var id=cb.getAttribute('data-can');cb.checked=!!P.can[id];
      cb.addEventListener('change',function(){if(cb.checked)P.can[id]=1;else delete P.can[id];save()})});
    Array.prototype.forEach.call(document.querySelectorAll('.iq'),function(box){
      var ch=box.getAttribute('data-ch'),pool=Q.filter(function(q){return q.ch===ch}),size=Math.min(5,pool.length);
      box.innerHTML='<div class="gbar" style="margin-top:0"><button type="button" class="primary iq-new">New round of '+(size||5)+'</button><span class="score"></span></div><div class="q"></div><div class="opts"></div><div class="expl hidden"></div><div class="gbar" style="margin-top:.8rem"><button type="button" class="iq-next">Next question →</button></div>';
      var quiz=makeQuiz({root:box,qEl:box.querySelector('.q'),oEl:box.querySelector('.opts'),eEl:box.querySelector('.expl'),sEl:box.querySelector('.score'),nextBtn:box.querySelector('.iq-next'),size:5,
        pool:function(){return pool},
        head:function(q,i,n){return '<span style="font-family:var(--ui);font-size:.72rem;color:var(--muted);font-weight:600;letter-spacing:.08em">QUESTION '+(i+1)+' OF '+n+'</span><br>'},
        key:function(){return ch}});
      box.querySelector('.iq-new').addEventListener('click',quiz.newRound);quiz.newRound()});
    Array.prototype.forEach.call(document.querySelectorAll('.askai'),function(box){
      var n=box.getAttribute('data-ch'),ta=box.querySelector('textarea'),msg=box.querySelector('.ask-msg');
      box.querySelector('.ask-copy').addEventListener('click',function(){
        var q=ta.value.trim();if(!q){msg.textContent='Write your question first.';return}
        var text=(B.rules||'')+'\n\n=== TEXT OF CHAPTER '+n+' ===\n'+chapterText()+'\n=== END OF CHAPTER TEXT ===\n\nStudent question: '+q;
        copyText(text).then(function(){msg.innerHTML='Copied. Now <a href="https://claude.ai/new" target="_blank" rel="noopener">open Claude</a> (or another assistant) and paste.'},function(){msg.textContent='Copying was blocked by the browser. Try again, or use the Claude edition.'})})});
    var rs=document.getElementById('pg-reset');
    if(rs)rs.addEventListener('click',function(){if(rs.getAttribute('data-arm')!=='1'){rs.setAttribute('data-arm','1');rs.textContent='Click again to erase checklist ticks and quiz scores';return}
      P.can={};P.quiz={};P.test=null;rs.removeAttribute('data-arm');rs.textContent='Reset my progress';save()});
    subs.push(render);render();
  }
  function saveTest(o){var d=new Date();P.test={date:d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2),ok:o.ok,n:o.n,pts:o.pts,band:o.band};save()}
  /* links to a section that lives on another page of the book */
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href^="#"]'):null;if(!a)return;
    var id=decodeURIComponent(a.getAttribute('href').slice(1));if(!id||document.getElementById(id))return;var pg=B.pages[id];if(pg){e.preventDefault();location.href=pg+'#'+id}},true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  return {chapterText:chapterText,Q:Q,makeQuiz:makeQuiz,shuffle:shuffle,typeset:typeset,init:function(){},saveTest:saveTest,_P:function(){return P}};
})();
