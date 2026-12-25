/* H69K releases use their own signing key and sequence. */
function portCall(method, params) {
 return rpc.declare({object:'luci.h69k-port',method:method,params:params||[]});
}
function portLabel(n){return +n===3?'r2.1':+n===4?'r4':+n===5?'r2.2':+n===6?'r2.3':+n===7?'r2.4':+n===8?'r2.5':+n===9?'r2.6':+n===10?'r2.7':+n===11?'r2.8':+n===12?'r2.9':+n===13?'r2.10':+n===14?'r2.11':+n===15?'r2.12':+n===16?'r2.13':+n===17?'r2.14':+n===18?'r2.15':+n===19?'r2.16':+n===20?'r2.17':'r'+n;}
var portRPC = {status:portCall('status'),check:portCall('check'),download:portCall('download',['serial']),
 install:portCall('install',['serial','confirm']),clear:portCall('clear')};
function portCard() {
 var card=E('div',{'class':'o-card','id':'hk-port'}),timer,working=false,seen=false;
 var labels={idle:'可单独检查 H69K MAX 移植版本。',checking:'正在连接 GitHub 并验证发布签名…',
 available:'发现新版，签名已验证。',current:'已是最新移植版。',downloading:'正在下载至路由器内存…',
 verifying:'正在校验镜像与分区兼容性…',ready:'签名、大小、SHA-256 和系统预检均已通过。',
 confirming:'正在做刷写前的最后校验…',flashing:'正在升级，请勿断电。设备会自动重启。',
 interrupted:'上次任务未完成，请重新检查。',signature:'签名校验失败，已停止。',wrong_board:'机型或发布平台不匹配，已停止。',
 invalid:'更新清单格式不正确。',unreachable:'未取得 GitHub 发布清单，请确认已有正式版本并检查网络。',
 space:'可用内存不足，请稍后重试。',transfer:'下载失败，请检查 GitHub 连接后重试。',
 corrupt:'文件大小或 SHA-256 不匹配，已停止。',wrong_image:'镜像与 H69K MAX 不匹配。',incompatible:'系统兼容性预检未通过，已停止。',
 failed:'系统未完成升级，请检查设备状态。',offline:'无法读取本机移植版本，请刷新重试。'};
 function button(text,fn,main){
  return E('button',{type:'button','class':'btn cbi-button '+(main?'cbi-button-action':'cbi-button-neutral'),
   click:fn},text);
 }
 function confirmInstall(s){
  var input=E('input',{type:'checkbox'}),go=button('确认升级并重启',function(){
   if(!input.checked)return;
   go.disabled=true;ui.hideModal();run('install',s.serial);
  },true);
  go.disabled=true;input.onchange=function(){go.disabled=!input.checked;};
  ui.showModal('升级至 H69K MAX · '+portLabel(s.serial),[
   E('p',{},'将按系统默认规则保留配置。手动安装的插件和自定义文件可能需要重新安装。'),
   E('p',{},'升级会中断网络并重启设备。请先备份，期间切勿断电。'),
   E('label',{},[input,' 我已备份并确认升级这台 H69K MAX']),
   E('div',{'class':'right','style':'margin-top:1rem'},[button('取消',function(){ui.hideModal();}),' ',go])
  ]);
 }
 function draw(s){
  var st=s.state,active=['checking','downloading','verifying','confirming','flashing'].indexOf(st)>=0;
  var actions=[],msg=labels[st]||'请重新检查。',detail=[];
  if(st==='flashing')seen=true;
  if(st==='downloading'&&+s.size)msg+=' '+fmtSize(+s.received||0)+' / '+fmtSize(+s.size);
  if(!active){
   actions.push(button(st==='offline'?'重试':'检查移植版更新',function(){run(st==='offline'?'status':'check');},!s.serial||st==='current'));
   if(['available','transfer','space'].indexOf(st)>=0)actions.push(button('下载并校验',function(){run('download',s.serial);},true));
   if(st==='ready')actions.push(button('升级并重启',function(){confirmInstall(s);},true));
   if(['ready','corrupt','incompatible','wrong_image'].indexOf(st)>=0)actions.push(button('清除下载',function(){run('clear');}));
  }
  if(s.serial){
   if(s.notes)detail.push(E('p',{'class':'o-note','style':'white-space:pre-line'},s.notes));
   detail.push(E('details',{'class':'o-note'},[E('summary',{},'镜像信息 · '+fmtSize(+s.size)),
    E('code',{'style':'overflow-wrap:anywhere;white-space:normal'},'SHA-256 '+s.digest)]));
  }
  dom.content(card,[E('div',{'class':'o-h'},[ico('↻'),E('h3',{},'H69K MAX 移植版')]),
   E('div',{'class':'o-row'},[kv('本机移植版本',s.current==null?'—':(+s.current?portLabel(s.current):'初始版'),'hk-local'),
   kv('GitHub 发布版本',s.serial?portLabel(s.serial):'—','hk-remote'),
   E('a',{href:'https://github.com/xxle2/H69K-MAX/releases',target:'_blank',rel:'noopener noreferrer'},'发布记录 ↗')]),
   E('p',{'class':'o-note','role':'status','id':'hk-result'},msg)].concat(detail,[E('div',{'class':'o-actions'},actions)]));
  if(active)timer=setTimeout(function(){if(card.isConnected)run('status');},1800);
 }
 function run(op,id){
  if(working)return;
  working=true;clearTimeout(timer);
  var p=op==='install'?portRPC.install(id,'H69K-r'+id):op==='download'?portRPC.download(id):portRPC[op]();
  p.then(function(s){working=false;draw(s);}).catch(function(){
   working=false;
   if(seen){ui.showModal('等待设备重启',[E('p',{'class':'spinning'},'请保持供电，网络恢复后重新登录。')]);ui.awaitReconnect(window.location.hostname);}
   else draw({state:'offline'});
  });
 }
 run('status');
 return card;
}
