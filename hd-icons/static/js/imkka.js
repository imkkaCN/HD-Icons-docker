// IMKKA 图标库前端 — 基于 HD-Icons-docker (MIT, 作者小迪同学) 二次开发
// 接口与上游一致：/images?type=&search=、/check-update、/upload-image、/delete-image
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var type='all', query='', timer=null, selected=[];
var catName={'all':'全部','border-radius':'圆角','circle':'圆形','svg':'矢量 SVG','upload':'我上传的'};

function toast(t){var e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(e._t);e._t=setTimeout(function(){e.classList.remove('show')},2000)}
function iconUrl(img){return location.origin+'/icons/'+(img.type==='upload'?'upload':'HD-Icons/'+img.type)+'/'+encodeURIComponent(img.name)}
function thumbUrl(img){
  if(img.name.toLowerCase().endsWith('.svg'))return iconUrl(img);
  return location.origin+'/icons/thumbnails/'+img.type+'/'+encodeURIComponent(img.name);
}
async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true}
  catch(e){
    var ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);
    ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(_){}
    ta.remove();return ok;
  }
}

async function load(){
  $('status').textContent='加载中…';
  var res,images;
  try{
    res=await fetch('/images?type='+encodeURIComponent(type)+'&search='+encodeURIComponent(query));
    images=await res.json();
  }catch(e){$('status').textContent='加载失败，检查网络后刷新';return}
  var box=$('image-container');box.innerHTML='';
  $('empty').hidden=images.length>0;
  $('status').textContent=query
    ? '“'+query+'” 共找到 '+images.length+' 个'
    : catName[type]+' · 共 '+images.length+' 个图标，单击复制地址';
  var frag=document.createDocumentFragment();
  images.forEach(function(img){
    var card=document.createElement('div');card.className='image-card';card.tabIndex=0;
    card.title='单击复制：'+img.name;
    var url=iconUrl(img);
    card.innerHTML='<div class="thumb"><img loading="lazy" alt=""></div>'+
      '<div class="filename"></div><div class="copied">已复制 ✓</div>'+
      '<div class="card-actions"><button class="zoom" title="预览">⤢</button>'+
      (img.type==='upload'?'<button class="del" title="删除">✕</button>':'')+'</div>';
    var im=card.querySelector('img');im.src=thumbUrl(img);im.alt=img.name;
    im.onerror=function(){im.src=url};
    card.querySelector('.filename').textContent=img.name.replace(/\.[^.]+$/,'');
    async function doCopy(){
      if(await copyText(url)){
        var c=card.querySelector('.copied');c.classList.add('show');
        setTimeout(function(){c.classList.remove('show')},1200);
        toast('已复制 '+img.name);
      }else toast(url);
    }
    card.addEventListener('click',doCopy);
    card.addEventListener('keydown',function(e){if(e.key==='Enter')doCopy()});
    card.querySelector('.zoom').addEventListener('click',function(e){e.stopPropagation();preview(img,url)});
    var del=card.querySelector('.del');
    if(del)del.addEventListener('click',async function(e){
      e.stopPropagation();
      if(!confirm('删除图标 '+img.name+'？'))return;
      var r=await fetch('/delete-image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({image_name:img.name})});
      var d=await r.json();
      if(d.status==='success'){toast('已删除');load()}else toast('删除失败');
    });
    frag.appendChild(card);
  });
  box.appendChild(frag);
}

function preview(img,url){
  $('preview-img').src=url;$('preview-name').textContent=img.name;$('preview-url').textContent=url;
  $('preview-modal').hidden=false;
  $('copy-preview').onclick=async function(){toast(await copyText(url)?'已复制地址':url)};
}
$('close-preview').onclick=function(){$('preview-modal').hidden=true};
$('preview-modal').addEventListener('click',function(e){if(e.target===this)this.hidden=true});

// 分类
$('cats').addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;
  type=b.dataset.type;
  this.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
  load();
});

// 搜索：输入即搜（防抖），不用回车
$('search').addEventListener('input',function(){
  query=this.value.trim();$('clear-search').hidden=!query;
  clearTimeout(timer);timer=setTimeout(load,260);
});
$('clear-search').onclick=function(){$('search').value='';query='';this.hidden=true;load();$('search').focus()};

// 主题：齿轮菜单里选外观（深色默认 / 浅色 / 跟随系统）
function applyThemePref(p){
  if(p!=='dark'&&p!=='light'&&p!=='system')p='dark';
  var t=p==='system'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):p;
  document.documentElement.dataset.theme=t;
  document.documentElement.dataset.themePref=p;
  localStorage.setItem('imkka-icons-theme',p);
  var m=document.querySelector('meta[name="theme-color"]');
  if(m)m.setAttribute('content',t==='dark'?'#07080a':'#f6f6f8');
  document.querySelectorAll('[data-theme-pref]').forEach(function(b){
    var on=b.dataset.themePref===p;
    b.classList.toggle('on',on);b.setAttribute('aria-checked',on?'true':'false');
  });
}
applyThemePref(document.documentElement.dataset.themePref||localStorage.getItem('imkka-icons-theme')||'dark');
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',function(){
  if(document.documentElement.dataset.themePref==='system')applyThemePref('system');
});
document.querySelectorAll('[data-theme-pref]').forEach(function(b){
  b.addEventListener('click',function(){applyThemePref(b.dataset.themePref)});
});
// 齿轮菜单开合
var settingsBtn=$('settings-btn'),settingsMenu=$('settings-menu');
function closeSettings(){settingsMenu.classList.remove('open');settingsBtn.setAttribute('aria-expanded','false')}
settingsBtn.addEventListener('click',function(e){
  e.stopPropagation();
  var open=settingsMenu.classList.toggle('open');
  settingsBtn.setAttribute('aria-expanded',open?'true':'false');
});
settingsMenu.addEventListener('click',function(e){e.stopPropagation()});
document.addEventListener('click',closeSettings);
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSettings()});

// 检查更新
$('check-update').onclick=async function(){
  toast('正在检查图标库更新…');
  try{var d=await (await fetch('/check-update')).json();
    toast(d.status==='有更新'?'图标库已更新，刷新看看':'已是最新');
    if(d.status==='有更新')load();
  }catch(e){toast('检查失败，稍后再试')}
};

// 上传
var modal=$('upload-modal'),dz=$('drop-zone'),fi=$('file-input');
$('upload-button').onclick=function(){modal.hidden=false};
$('close-upload').onclick=function(){modal.hidden=true};
modal.addEventListener('click',function(e){if(e.target===this)this.hidden=true});
dz.onclick=function(){fi.click()};
['dragover','dragleave','drop'].forEach(function(ev){dz.addEventListener(ev,function(e){
  e.preventDefault();dz.classList.toggle('drag',ev==='dragover');
  if(ev==='drop')pick(e.dataTransfer.files);
})});
fi.onchange=function(){pick(fi.files)};
function pick(files){
  selected=Array.from(files).filter(function(f){return /\.(png|jpe?g|gif|webp|svg|bmp|tiff?|apng|ico)$/i.test(f.name)});
  $('file-list').innerHTML=selected.map(function(f,i){return '<li>'+(i+1)+'. '+f.name+'</li>'}).join('');
  $('upload-status').textContent=selected.length?'已选 '+selected.length+' 个文件':'没有可上传的图片文件';
}
$('do-upload').onclick=function(){
  if(!selected.length){toast('先选择文件');return}
  var fd=new FormData();selected.forEach(function(f){fd.append('file',f)});
  var xhr=new XMLHttpRequest();xhr.open('POST','/upload-image',true);
  $('progress-wrap').hidden=false;
  xhr.upload.onprogress=function(e){if(e.lengthComputable)$('progress-bar').style.width=(e.loaded/e.total*100)+'%'};
  xhr.onload=function(){
    if(xhr.status===200){toast('上传完成');modal.hidden=true;selected=[];$('file-list').innerHTML='';load()}
    else $('upload-status').textContent='上传失败（'+xhr.status+'）';
  };
  xhr.onerror=function(){$('upload-status').textContent='上传失败，网络错误'};
  xhr.send(fd);
};

load();
})();
