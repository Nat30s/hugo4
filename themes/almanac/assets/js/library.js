/* Almanac - Library page: search, filter and sort every post.
   Reads the site's /index.json (title, url, date, category, tags, author). Vanilla JS, no build step. */
(function () {
  'use strict';
  var root = document.querySelector('.lib');
  if (!root) return;

  var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function fmt(iso) { var p = String(iso).split('-'); return p.length === 3 ? (+p[2]) + ' ' + MON[+p[1] - 1] + ' ' + p[0] : ''; }

  /* ---------- state ---------- */
  var DATA=[];
  var st={q:'',cats:{},tags:{},matchAll:false,sort:'date',dir:'desc',size:10,page:1,showAllTags:false,tagFind:'',expanded:{}};
  var $=function(id){return document.getElementById(id);};
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function keys(o){return Object.keys(o);}

  function matches(p,ignore){
    var terms=st.q.toLowerCase().split(/\s+/).filter(Boolean);
    for(var i=0;i<terms.length;i++) if(p.hay.indexOf(terms[i])<0) return false;
    if(ignore!=='cat'){var cs=keys(st.cats); if(cs.length&&!st.cats[p.category]) return false;}
    if(ignore!=='tag'){var ts=keys(st.tags); if(ts.length){
      if(st.matchAll){for(var j=0;j<ts.length;j++) if(p.tags.indexOf(ts[j])<0) return false;}
      else{var any=false;for(var k=0;k<ts.length;k++) if(p.tags.indexOf(ts[k])>=0){any=true;break;} if(!any) return false;}}}
    return true;
  }
  function filtered(){return DATA.filter(function(p){return matches(p);});}
  function sorted(list){
    var k=st.sort, m=st.dir==='asc'?1:-1;
    return list.slice().sort(function(a,b){
      var x=a[k],y=b[k], c=x<y?-1:x>y?1:0;
      if(k==='title'||k==='category'||k==='author') c=String(x).localeCompare(String(y),'en',{sensitivity:'base'});
      if(c) return c*m;
      return a.date<b.date?1:a.date>b.date?-1:a.title.localeCompare(b.title);
    });
  }
  function highlight(text){
    var terms=st.q.split(/\s+/).filter(Boolean); if(!terms.length) return esc(text);
    var re=new RegExp('('+terms.map(function(t){return t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}).join('|')+')','ig');
    return text.split(re).map(function(part,i){return i%2?'<mark>'+esc(part)+'</mark>':esc(part);}).join('');
  }

  /* ---------- render ---------- */
  function renderPanel(){
    var cats={}, tags={}, catTotal={}, totalTags={};
    DATA.forEach(function(p){ if(p.category) catTotal[p.category]=1; p.tags.forEach(function(t){totalTags[t]=(totalTags[t]||0)+1;}); });
    var allCats=keys(catTotal).sort(function(a,b){return a.localeCompare(b,'en',{sensitivity:'base'});});
    DATA.forEach(function(p){ if(matches(p,'cat')) cats[p.category]=(cats[p.category]||0)+1; if(matches(p,'tag')) p.tags.forEach(function(t){tags[t]=(tags[t]||0)+1;}); });
    $('lib-cats').innerHTML=allCats.map(function(c){var n=cats[c]||0,on=!!st.cats[c];
      return '<li class="'+(n===0&&!on?'zero':'')+'"><label><input type="checkbox" data-cat="'+esc(c)+'"'+(on?' checked':'')+(n===0&&!on?' disabled':'')+'> '+esc(c)+'<span class="n">'+n+'</span></label></li>';}).join('');
    var all=keys(totalTags).sort(function(a,b){return totalTags[b]-totalTags[a]||a.localeCompare(b);});
    var find=st.tagFind.toLowerCase().trim();
    var vis=all.filter(function(t,i){return find?t.indexOf(find)>=0:(st.showAllTags||i<10||st.tags[t]);});
    $('lib-tags').innerHTML=vis.length?vis.map(function(t){var n=tags[t]||0,on=!!st.tags[t];
      return '<button type="button" class="lib-pill'+(on?' on':'')+'" data-tag="'+esc(t)+'"'+(n===0&&!on?' disabled':'')+'>#'+esc(t)+'<span class="n">'+n+'</span></button>';}).join(''):'<span class="lib-empty-tags">No tag matches &ldquo;'+esc(st.tagFind)+'&rdquo;</span>';
    var more=$('lib-tagmore'); more.hidden=!!find||all.length<=10; more.textContent=st.showAllTags?'Show fewer tags':'Show all '+all.length+' tags';
  }
  function renderChips(){
    var h='';
    if(st.q.trim()) h+='<span class="lib-chip"><em>Search</em> &ldquo;'+esc(st.q.trim())+'&rdquo;<button data-rm="q" aria-label="Remove search">&times;</button></span>';
    keys(st.cats).forEach(function(c){h+='<span class="lib-chip"><em>Category</em> '+esc(c)+'<button data-rm-cat="'+esc(c)+'" aria-label="Remove">&times;</button></span>';});
    keys(st.tags).forEach(function(t){h+='<span class="lib-chip">#'+esc(t)+'<button data-rm-tag="'+esc(t)+'" aria-label="Remove">&times;</button></span>';});
    $('lib-chips').innerHTML=h;
    var nF=keys(st.cats).length+keys(st.tags).length, b=$('lib-fcount'); b.textContent=nF; b.hidden=!nF;
    $('lib-reset').hidden=!(nF||st.q.trim());
  }
  function renderTable(){
    var list=sorted(filtered()), total=list.length, size=st.size||total||1, pages=Math.max(1,Math.ceil(total/size));
    if(st.page>pages) st.page=pages;
    var from=(st.page-1)*size, slice=list.slice(from,from+size);
    $('lib-showing').innerHTML=total?'Showing <strong>'+(from+1)+'&ndash;'+(from+slice.length)+'</strong> of <strong>'+total+'</strong> posts'+(total!==DATA.length?' &middot; filtered from '+DATA.length:''):'<strong>0</strong> posts'+(DATA.length?' &middot; filtered from '+DATA.length:'');
    $('lib-body').innerHTML=slice.length?slice.map(function(p){
      var exp=st.expanded[p.id], shown=exp?p.tags:p.tags.slice(0,2), rest=p.tags.length-shown.length;
      return '<tr><td class="c-title"><a class="lib-title" href="'+esc(p.url)+'">'+highlight(p.title)+'</a></td>'+
        '<td class="c-cat">'+(p.category?'<button type="button" class="lib-cat'+(st.cats[p.category]?' on':'')+'" data-cat-toggle="'+esc(p.category)+'">'+esc(p.category)+'</button>':'')+'</td>'+
        '<td class="c-tags">'+shown.map(function(t){return '<button type="button" class="lib-tag'+(st.tags[t]?' on':'')+'" data-tag-toggle="'+esc(t)+'">#'+esc(t)+'</button>';}).join('')+
          (rest>0?'<button type="button" class="lib-more" data-more="'+p.id+'" aria-label="Show '+rest+' more tags">+'+rest+'</button>':'')+'</td>'+
        '<td class="c-date"><time datetime="'+p.date+'">'+fmt(p.date)+'</time></td><td class="c-author">'+esc(p.author)+'</td></tr>';}).join('')
      :'<tr><td class="lib-none" colspan="5">No posts match these filters.<br><button type="button" class="lib-btn" data-reset>Reset all</button></td></tr>';
    [].forEach.call(document.querySelectorAll('.lib-table th[data-sort]'),function(th){th.setAttribute('aria-sort',th.dataset.sort===st.sort?(st.dir==='asc'?'ascending':'descending'):'none');});
    $('lib-sortsel').value=st.sort+'-'+st.dir;
    var pg=''; function btn(l,p,on,dis,aria){return '<button type="button" data-page="'+p+'"'+(on?' class="on"':'')+(dis?' disabled':'')+(aria?' aria-label="'+aria+'"':'')+'>'+l+'</button>';}
    if(pages>1){
      pg+=btn('&lsaquo;',st.page-1,false,st.page===1,'Previous page');
      var set={1:1,2:1}; set[pages]=1; set[pages-1]=1; set[st.page]=1; set[st.page-1]=1; set[st.page+1]=1;
      var nums=keys(set).map(Number).filter(function(n){return n>=1&&n<=pages;}).sort(function(a,b){return a-b;}), last=0;
      nums.forEach(function(n){if(n-last>1) pg+='<span class="gap">&hellip;</span>'; pg+=btn(n,n,n===st.page,false); last=n;});
      pg+=btn('&rsaquo;',st.page+1,false,st.page===pages,'Next page');
    }
    $('lib-pager').innerHTML=pg;
  }
  function render(){renderPanel();renderChips();renderTable();}

  /* ---------- events ---------- */
  function toggle(map,k){ if(map[k]) delete map[k]; else map[k]=1; st.page=1; render(); }
  function resetAll(){st.q='';st.cats={};st.tags={};st.tagFind='';st.page=1;$('lib-q').value='';$('lib-tagfind').value='';render();}
  $('lib-q').addEventListener('input',function(){st.q=this.value;st.page=1;render();});
  $('lib-tagfind').addEventListener('input',function(){st.tagFind=this.value;renderPanel();});
  $('lib-matchall').addEventListener('change',function(){st.matchAll=this.checked;st.page=1;render();});
  $('lib-tagmore').addEventListener('click',function(){st.showAllTags=!st.showAllTags;renderPanel();});
  $('lib-size').addEventListener('change',function(){st.size=+this.value;st.page=1;renderTable();});
  $('lib-sortsel').addEventListener('change',function(){var p=this.value.split('-');st.sort=p[0];st.dir=p[1];st.page=1;renderTable();});
  $('lib-reset').addEventListener('click',resetAll);
  $('lib-filters-btn').addEventListener('click',function(){var open=this.getAttribute('aria-expanded')!=='true';this.setAttribute('aria-expanded',open);$('lib-panel').hidden=!open;});
  document.querySelector('.lib').addEventListener('click',function(e){
    var t=e.target, el;
    if((el=t.closest('[data-reset]'))) return resetAll();
    if((el=t.closest('[data-tag]'))) return toggle(st.tags,el.dataset.tag);
    if((el=t.closest('[data-tag-toggle]'))) return toggle(st.tags,el.dataset.tagToggle);
    if((el=t.closest('[data-cat-toggle]'))) return toggle(st.cats,el.dataset.catToggle);
    if((el=t.closest('[data-more]'))){st.expanded[el.dataset.more]=1;return renderTable();}
    if((el=t.closest('[data-rm]'))){st.q='';$('lib-q').value='';st.page=1;return render();}
    if((el=t.closest('[data-rm-cat]'))) return toggle(st.cats,el.dataset.rmCat);
    if((el=t.closest('[data-rm-tag]'))) return toggle(st.tags,el.dataset.rmTag);
    if((el=t.closest('[data-page]'))){st.page=+el.dataset.page;renderTable();var top=document.querySelector('.lib-meta').getBoundingClientRect().top+window.pageYOffset-80;window.scrollTo({top:top,behavior:'smooth'});return;}
    if((el=t.closest('th[data-sort] button'))){var k=el.parentNode.dataset.sort; if(st.sort===k) st.dir=st.dir==='asc'?'desc':'asc'; else {st.sort=k;st.dir=k==='date'?'desc':'asc';} st.page=1; return renderTable();}
  });
  document.querySelector('.lib').addEventListener('change',function(e){var c=e.target.closest('[data-cat]'); if(c) toggle(st.cats,c.dataset.cat);});


  /* ---------- load the data, then draw ---------- */
  function fail(msg) { $('lib-body').innerHTML = '<tr><td class="lib-none" colspan="5">' + msg + '</td></tr>'; }
  fetch(root.getAttribute('data-index'))
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (list) {
      DATA = list.map(function (p, i) {
        var tags = Array.isArray(p.tags) ? p.tags.map(String) : [];
        var o = { id: i, title: String(p.title || ''), url: p.url || '#', date: String(p.date || ''), category: String(p.category || ''), author: String(p.author || ''), tags: tags };
        o.hay = (o.title + ' ' + o.category + ' ' + tags.join(' ') + ' ' + o.author).toLowerCase();
        return o;
      });
      render();
    })
    .catch(function () { fail('Could not load the post list. Please try again later.'); });
})();
