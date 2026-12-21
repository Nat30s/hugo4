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
  function pad(n){return (n<10?'0':'')+n;}
  function isoOf(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
  function ago(n){var t=new Date();return isoOf(new Date(t.getFullYear(),t.getMonth(),t.getDate()-n));}
  var st={q:'',cats:{},auths:{},tags:{},matchAll:false,pre:'',from:'',to:'',sort:'date',dir:'desc',size:10,page:1,panelOpen:false,showAllTags:false,tagFind:'',expanded:{}};
  var $=function(id){return document.getElementById(id);}, root=$('lib');
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function keys(o){return Object.keys(o);}
  var PRE=[['','Any time'],['30','Last 30 days'],['90','Last 3 months'],['year','This year']];
  var GT={cat:'Category',author:'Author',date:'Date',tags:'Tags'};
  function customRange(){var a=st.from||'0000',b=st.to||'9999';return a<=b?[a,b]:[b,a];}   /* From after To is read as the earlier-to-later range */
  function range(p){var y=new Date().getFullYear();return p==='30'?[ago(30),'9999']:p==='90'?[ago(90),'9999']:p==='year'?[y+'-01-01',y+'-12-31']:p==='custom'?customRange():null;}

  function matches(p,ignore){
    var terms=st.q.toLowerCase().split(/\s+/).filter(Boolean);
    for(var i=0;i<terms.length;i++) if(p.hay.indexOf(terms[i])<0) return false;
    if(ignore!=='cat'&&keys(st.cats).length&&!st.cats[p.category]) return false;
    if(ignore!=='author'&&keys(st.auths).length&&!st.auths[p.author]) return false;
    if(ignore!=='tag'){var ts=keys(st.tags); if(ts.length){
      if(st.matchAll){for(var j=0;j<ts.length;j++) if(p.tags.indexOf(ts[j])<0) return false;}
      else{var any=false;for(var k=0;k<ts.length;k++) if(p.tags.indexOf(ts[k])>=0){any=true;break;} if(!any) return false;}}}
    if(ignore!=='date'){var d=range(st.pre); if(d&&(p.date<d[0]||p.date>d[1])) return false;}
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
  function facet(ignore,get){var o={};DATA.forEach(function(p){if(matches(p,ignore)) get(p).forEach(function(k){o[k]=(o[k]||0)+1;});});return o;}

  /* ---------- filter groups (shared by both layouts) ---------- */
  function checklist(map,attr,get,ignore){
    var all={};DATA.forEach(function(p){get(p).forEach(function(k){if(k) all[k]=1;});});
    var c=facet(ignore,get);
    return '<ul class="lib-cats">'+keys(all).sort(function(a,b){return a.localeCompare(b,'en',{sensitivity:'base'});}).map(function(k){var n=c[k]||0,on=!!map[k];
      return '<li class="'+(n===0&&!on?'zero':'')+'"><label><input type="checkbox" data-'+attr+'="'+esc(k)+'"'+(on?' checked':'')+(n===0&&!on?' disabled':'')+'> '+esc(k)+'<span class="n">'+n+'</span></label></li>';}).join('')+'</ul>';
  }
  function dateHTML(){
    return '<div class="lib-presets">'+PRE.map(function(x){var d=range(x[0]),n=DATA.filter(function(p){return matches(p,'date')&&(!d||(p.date>=d[0]&&p.date<=d[1]));}).length;
      return '<button type="button" class="lib-pill'+(st.pre===x[0]?' on':'')+'" data-pre="'+x[0]+'">'+x[1]+'<span class="n">'+n+'</span></button>';}).join('')+'</div>'+
      '<div class="lib-range"><label>From<input type="date" id="lib-df" value="'+st.from+'"></label><label>To<input type="date" id="lib-dt" value="'+st.to+'"></label></div>';
  }
  function tagPills(){
    var total={};DATA.forEach(function(p){p.tags.forEach(function(t){total[t]=(total[t]||0)+1;});});
    var c=facet('tag',function(p){return p.tags;});
    var all=keys(total).sort(function(a,b){return total[b]-total[a]||a.localeCompare(b);});
    var find=st.tagFind.toLowerCase().trim();
    var vis=all.filter(function(t,i){return find?t.indexOf(find)>=0:(st.showAllTags||i<10||st.tags[t]);});
    return (vis.length?'<div class="lib-pills">'+vis.map(function(t){var n=c[t]||0,on=!!st.tags[t];
      return '<button type="button" class="lib-pill'+(on?' on':'')+'" data-tag="'+esc(t)+'"'+(n===0&&!on?' disabled':'')+'>#'+esc(t)+'<span class="n">'+n+'</span></button>';}).join('')+'</div>':'<span class="lib-empty-tags">No tag matches &ldquo;'+esc(st.tagFind)+'&rdquo;</span>')+
      (find||all.length<=10?'':'<button type="button" class="lib-link" data-more>'+(st.showAllTags?'Show fewer tags':'Show all '+all.length+' tags')+'</button>');
  }
  function groupBody(k){
    if(k==='cat') return checklist(st.cats,'cat',function(p){return [p.category];},'cat');
    if(k==='author') return checklist(st.auths,'auth',function(p){return [p.author];},'author');
    if(k==='date') return dateHTML();
    return '<div class="lib-tagtools"><input id="lib-tagfind" class="lib-tagfind" type="search" placeholder="Find a tag" autocomplete="off" aria-label="Find a tag" value="'+esc(st.tagFind)+'"><label class="lib-match"><input type="checkbox" id="lib-matchall"'+(st.matchAll?' checked':'')+'> Match all selected tags</label></div><div id="lib-tagbox">'+tagPills()+'</div>';
  }
  function nSel(k){return k==='cat'?keys(st.cats).length:k==='author'?keys(st.auths).length:k==='tags'?keys(st.tags).length:(st.pre?1:0);}
  function renderFilters(){
    var panel=$('lib-panel');
    panel.innerHTML=['cat','author','date','tags'].map(function(k){return '<div class="lib-g lib-g-'+k+'"><h4>'+GT[k]+'</h4>'+groupBody(k)+'</div>';}).join('');
    panel.hidden=!st.panelOpen;
    $('lib-filters-btn').setAttribute('aria-expanded',st.panelOpen);
  }
  function renderChips(){
    var h='', nF=keys(st.cats).length+keys(st.auths).length+keys(st.tags).length+(st.pre?1:0);
    if(st.q.trim()) h+='<span class="lib-chip"><em>Search</em> &ldquo;'+esc(st.q.trim())+'&rdquo;<button data-rm="q" aria-label="Remove search">&times;</button></span>';
    keys(st.cats).forEach(function(c){h+='<span class="lib-chip"><em>Category</em> '+esc(c)+'<button data-rm-cat="'+esc(c)+'" aria-label="Remove">&times;</button></span>';});
    keys(st.auths).forEach(function(a){h+='<span class="lib-chip"><em>Author</em> '+esc(a)+'<button data-rm-auth="'+esc(a)+'" aria-label="Remove">&times;</button></span>';});
    if(st.pre){var cr=customRange(),lab=st.pre==='custom'?(st.from||st.to?(cr[0]==='0000'?'Start':fmt(cr[0]))+' &ndash; '+(cr[1]==='9999'?'Today':fmt(cr[1])):'Any time'):PRE.filter(function(x){return x[0]===st.pre;})[0][1];
      h+='<span class="lib-chip"><em>Date</em> '+lab+'<button data-rm-date aria-label="Remove">&times;</button></span>';}
    keys(st.tags).forEach(function(t){h+='<span class="lib-chip">#'+esc(t)+'<button data-rm-tag="'+esc(t)+'" aria-label="Remove">&times;</button></span>';});
    $('lib-chips').innerHTML=h;
    var b=$('lib-fcount'); b.textContent=nF; b.hidden=!nF;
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
          (rest>0?'<button type="button" class="lib-more" data-more-tags="'+p.id+'" aria-label="Show '+rest+' more tags">+'+rest+'</button>':'')+'</td>'+
        '<td class="c-date"><time datetime="'+p.date+'">'+fmt(p.date)+'</time></td>'+
        '<td class="c-author">'+(p.author?'<button type="button" class="lib-author'+(st.auths[p.author]?' on':'')+'" data-auth-toggle="'+esc(p.author)+'">'+esc(p.author)+'</button>':'')+'</td></tr>';}).join('')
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
  function render(){renderFilters();renderChips();renderTable();}

  /* ---------- events ---------- */
  function toggle(map,k){ if(map[k]) delete map[k]; else map[k]=1; st.page=1; render(); }
  function clearDate(){st.pre='';st.from='';st.to='';}
  function resetAll(){st.q='';st.cats={};st.auths={};st.tags={};clearDate();st.tagFind='';st.page=1;$('lib-q').value='';render();}
  $('lib-q').addEventListener('input',function(){st.q=this.value;st.page=1;renderChips();renderTable();renderFilters();});
  $('lib-size').addEventListener('change',function(){st.size=+this.value;st.page=1;renderTable();});
  $('lib-sortsel').addEventListener('change',function(){var p=this.value.split('-');st.sort=p[0];st.dir=p[1];st.page=1;renderTable();});
  $('lib-reset').addEventListener('click',resetAll);
  $('lib-filters-btn').addEventListener('click',function(){st.panelOpen=!st.panelOpen;renderFilters();});
  root.addEventListener('click',function(e){
    var t=e.target, el;
    if((el=t.closest('[data-reset]'))) return resetAll();
    if((el=t.closest('[data-tag]'))) return toggle(st.tags,el.dataset.tag);
    if((el=t.closest('[data-tag-toggle]'))) return toggle(st.tags,el.dataset.tagToggle);
    if((el=t.closest('[data-cat-toggle]'))) return toggle(st.cats,el.dataset.catToggle);
    if((el=t.closest('[data-auth-toggle]'))) return toggle(st.auths,el.dataset.authToggle);
    if((el=t.closest('[data-pre]'))){st.pre=el.dataset.pre;if(!st.pre){st.from='';st.to='';}st.page=1;return render();}
    if((el=t.closest('[data-more]'))){st.showAllTags=!st.showAllTags;return renderFilters();}
    if((el=t.closest('[data-more-tags]'))){st.expanded[el.dataset.moreTags]=1;return renderTable();}
    if((el=t.closest('[data-rm]'))){st.q='';$('lib-q').value='';st.page=1;return render();}
    if((el=t.closest('[data-rm-cat]'))) return toggle(st.cats,el.dataset.rmCat);
    if((el=t.closest('[data-rm-auth]'))) return toggle(st.auths,el.dataset.rmAuth);
    if((el=t.closest('[data-rm-tag]'))) return toggle(st.tags,el.dataset.rmTag);
    if((el=t.closest('[data-rm-date]'))){clearDate();st.page=1;return render();}
    if((el=t.closest('[data-page]'))){st.page=+el.dataset.page;renderTable();var top=document.querySelector('.lib-meta').getBoundingClientRect().top+window.pageYOffset-80;window.scrollTo({top:top,behavior:'smooth'});return;}
    if((el=t.closest('th[data-sort] button'))){var k=el.parentNode.dataset.sort; if(st.sort===k) st.dir=st.dir==='asc'?'desc':'asc'; else {st.sort=k;st.dir=k==='date'?'desc':'asc';} st.page=1; return renderTable();}
  });
  root.addEventListener('change',function(e){
    var t=e.target;
    if(t.dataset.cat) return toggle(st.cats,t.dataset.cat);
    if(t.dataset.auth) return toggle(st.auths,t.dataset.auth);
    if(t.id==='lib-matchall'){st.matchAll=t.checked;st.page=1;return render();}
    if(t.id==='lib-df'||t.id==='lib-dt'){if(t.id==='lib-df') st.from=t.value; else st.to=t.value; st.pre=(st.from||st.to)?'custom':''; st.page=1; render();}
  });
  root.addEventListener('input',function(e){if(e.target.id==='lib-tagfind'){st.tagFind=e.target.value;$('lib-tagbox').innerHTML=tagPills();}});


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
