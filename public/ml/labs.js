'use strict';
const experiment=(()=>{
 const green='var(--green)',gold='#dc803b',blue='#568bca',soft='var(--muted)',faint='var(--line)',ink='var(--ink)',bg='var(--paper)';
 const spec=[
 ['fit',3,'练习时长与模拟赛成绩','程序设计模拟赛的三名参赛学生分别练了 1、2、3 小时编程，比赛中分别通过 2、2、4 题。横轴表示赛前练习小时数，纵轴表示通过题数。你可以拖动直线上的空心圆。如果直线恰好经过第二名学生的成绩点，三个人的预测误差平方和一定更小吗？',{w:.5,b:1.5},[['w','斜率 w',-1,2.5,.01],['b','截距 b',-1,5,.01]]],
 ['descent',4,'学习率如何影响梯度下降','训练程序需要挑选参数 w，让损失 J = w² / 2 尽量小。两次实验里的 w 都从同一个非零值出发。学习率从 1.9 升到 2.1 后，w 与最优值 0 的距离还会逐步缩短吗？',{lr:.5,start:4},[['lr','学习率 η',.05,2.4,.05],['start','初始位置',-5,5,.25]],18],
 ['complexity',5,'多项式次数与预测误差','程序用蓝色的训练样本拟合多项式曲线，再用橙色的测试样本检验预测效果。多项式次数升高时，两组点的误差会一起下降吗？',{d:2},[['d','多项式次数',0,9,1]]],
 ['penalty',5,'L1 和 L2 约束如何改变最优权重','模型有两个权重 w₁ 和 w₂。绿色区域表示约束允许的权重组合。你逐渐缩小约束半径时，哪一种约束会先让第二个权重变成零？此时损失等高线在哪里接触绿色区域？',{r:2,kind:0},[['kind','约束',['L1 范数','L2 范数']],['r','半径',.2,5,.1]]],
 ['logistic',6,'逻辑回归的分类阈值','逻辑回归模型先根据样本的特征值 x 估计它属于正类的概率，再用概率阈值决定它属于哪一类。权重、截距和 x 都保持不变时，调整阈值会影响预测概率，还是只会改变最终的类别判断？',{w:1.5,b:-.5,t:.5,x:1},[['w','权重 w',-3,3,.1],['b','截距 b',-3,3,.1],['t','阈值',.05,.95,.05],['x','样本位置 x',-4,4,.1]]],
 ['metric',7,'阈值与 ROC 曲线','网站检测系统给 10 个网站的钓鱼风险打了分，其中 5 个确实是钓鱼网站。系统降低拦截阈值时，第一个正常网站在哪个分数被误拦？此时系统已经拦下了几个钓鱼网站？',{t:.6},[['t','分类阈值',0,1,.01]]],
 ['knn',8,'近邻怎样投票','星标代表需要分类的新点。你可以拖动星标和样本，也可以点击空白处添加样本。哪些位置的预测会随邻居数的变化而翻转？',{k:3,cls:0,pts:[[1,2,0],[2,3,0],[3,1,0],[4,3,0],[4.9,1.3,1],[6,3.5,1],[8,2,1],[9,3,1],[6.4,1,0]],x:5,y:2.35},[['k','邻居数 k',1,9,2],['cls','新增样本',['绿类','橙类']]]],
 ['tree',9,'餐厅等位的第一问','餐厅记录了 12 位顾客是否愿意等位。决策树可以按顾客到店时的客流、餐厅菜系或顾客是否饥饿分组。哪种划分会产生最多分支？哪种划分最能减少顾客是否愿意等位的不确定性？',{attr:0},[['attr','根节点',['客流','菜系','饥饿']]]],
 ['backprop',12,'误差怎样传回第一层','输入经过一个隐藏单元后，网络给出预测。如果预测低于目标，第一层权重一定会增大吗？第二层权重的正负怎样影响答案？',{x:1,w:.8,v:.6,y:1,lr:.5},[['x','输入 x',-2,2,.1],['w','初始 w',-3,3,.1],['v','初始 v',-3,3,.1],['y','目标 y',0,1,1],['lr','学习率',.1,4,.1]],40],
 ['conv',13,'卷积核怎样在图像上移动','左图的数字表示输入图像的像素值，卷积核会按固定的步幅在图像上移动。步幅从 1 变成 2 时，每行能放几个窗口？边缘补一圈零后，窗口数会改变多少？',{stride:1,p:0,f:0},[['stride','步幅',1,2,1],['p','补零宽度',0,1,1],['f','3 × 3 核',['垂直边缘','水平边缘','均值']]],25],
 ['svm',16,'间隔与支持向量','你可以把一个样本拖到另一类的点群中。惩罚系数增加后，分类边界会怎样移动？哪些点仍然落在间隔内？',{C:1,pts:[[1,1,-1],[2,3.5,-1],[2.5,2,-1],[3.8,3,-1],[5.7,2,1],[7.8,1,1],[8,3,1],[7,4,1]]},[['C','惩罚系数 C',.05,5,.05]]],
 ['kernel',16,'圆形边界如何变直','左图使用原坐标，右图把纵坐标换成点到原点的距离平方。左图中的哪条圆周对应右图的水平分界线？',{r:2},[['r','半径阈值',.5,3,.05]]],
 ['bayes',18,'从天气记录到后验概率','露天网球场的管理员根据前 14 天的天气记录预测今天是否适合打网球。今天晴朗、凉爽、湿度高而且有风。模型每考虑一项天气特征，“适合”和“不适合”两类的得分之比会怎样变化？',{a:0},[['a','每类计数加值 α',0,2,.25]],5],
 ['boost',20,'三次投票怎样纠错','三个点的标签依次为负、正、负。一个切分点无法把三点全分对，下一轮的分类器会更重视哪个点？',{n:0},[['n','并列时',['小阈值优先','大阈值优先']]],10],
 ['kmeans',22,'K-means 的簇中心会停在哪里','图中的每个点代表一个待分组的样本。十字标记代表各簇的中心，你可以拖动它们改变初始位置。两次实验从不同中心出发，最终分组和簇内平方和一定相同吗？',{k:3,pts:[[1,1],[1.3,1.8],[1.9,1.4],[2,2],[4.1,3.7],[4.8,3.3],[5,4],[5.6,3.8],[7.5,1],[8.1,2],[8.5,1.5],[8.9,.9]],centers:[[1,3.5],[3.3,1],[6.5,3.5],[8.3,2.5]]},[['k','簇数 K',2,4,1]],20],
 ['density',23,'DBSCAN 怎样根据邻域划分簇','当邻域半径变大时，哪些点会先成为核心点？两个簇之间多出一个边界点，算法就一定会把它们合并吗？',{r:1.03,n:4,i:5},[['r','邻域半径 ε',.25,2.5,.01],['n','最少点数（含自身）',2,8,1],['i','查看第几个点',1,16,1]]],
 ['pca',24,'把二维数据压到一条线','投影轴可以绕原点旋转。哪个方向保留的方差最大？这个方向是否也让样本到轴的平均平方距离最小？',{deg:0},[['deg','方向角（度）',0,180,.1]]]
 ].map(([id,ch,title,ask,init,inputs,max=0])=>({id,ch,title,ask,init,inputs,max}));
 const clamp=(x,l,r)=>Math.max(l,Math.min(r,x)),fmt=(x,d=3)=>Math.abs(x)>1e5?x.toExponential(2):String(+x.toFixed(d));
 const seq=(n,f=i=>i)=>Array.from({length:n},(_,i)=>f(i)),sum=a=>a.reduce((x,y)=>x+y,0),mean=a=>sum(a)/a.length,sq=x=>x*x,dist=(p,q)=>sq(p[0]-q[0])+sq(p[1]-q[1]),sig=z=>1/(1+Math.exp(-z));
 const line=(x,y,X,Y,c=soft,w=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}"/>`;
 const dot=(x,y,c=green,r=5,st=bg,w=1.5,drag='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${st}" stroke-width="${w}" ${drag!==''?'data-drag="'+drag+'"':''}/>`;
 const rect=(x,y,w,h,c=bg,r=5,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}" opacity="${o}"/>`;
 const label=(x,y,t,c=soft,s=14,a='middle')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="${a}" fill="${c}">${t}</text>`;
 const path=(points,c=green,w=2.6,fill='none')=>`<polyline points="${points.map(p=>p.map(x=>fmt(x,3)).join(',')).join(' ')}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-linejoin="round"/>`;
 function axis(x0=0,x1=10,y0=0,y1=5,left=45,top=20,W=520,H=250,nx=5,ny=5){
 const X=x=>left+(x-x0)/(x1-x0)*W,Y=y=>top+H-(y-y0)/(y1-y0)*H,pt=([x,y])=>[X(x),Y(y)],inv=([x,y])=>[clamp(x0+(x-left)/W*(x1-x0),x0,x1),clamp(y1-(y-top)/H*(y1-y0),y0,y1)];
 let grid='';
 for(let i=0;i<=nx;i++){let v=x0+i*(x1-x0)/nx,x=X(v);grid+=line(x,top,x,top+H,Math.abs(v)<1e-10?soft:faint)+label(x,top+H+21,fmt(v,2))}
 for(let j=0;j<=ny;j++){let v=y0+j*(y1-y0)/ny,y=Y(v);grid+=line(left,y,left+W,y,Math.abs(v)<1e-10?soft:faint)+label(left-7,y+5,fmt(v,2),soft,14,'end')}
 const curve=(f,c=green)=>path(seq(161,i=>{let x=x0+i*(x1-x0)/160;return [X(x),Y(f(x))]}),c);
 const frame=s=>`<svg x="${left-1}" y="${top-1}" width="${W+2}" height="${H+2}" viewBox="${left-1} ${top-1} ${W+2} ${H+2}" overflow="hidden">${s}</svg>`;
 return {X,Y,pt,inv,grid,curve,frame}
 }
 const show=(s,stats,note='',drag=null,limit,custom)=>({s,stats,note,drag,limit,custom});
 const run={};
 run.fit=o=>{
 const f=x=>o.w*x+o.b,low=Math.floor(Math.min(0,f(0),f(3.6))),high=Math.ceil(Math.max(6,f(0),f(3.6))),{X,Y,frame,inv,grid}=axis(0,4,low,high,44,16,515,246,4,Math.min(8,high-low)),A=[[1,2],[2,2],[3,4]],r=A.map(([x,y])=>f(x)-y);
 let s=grid+frame(line(X(0),Y(o.b),X(4),Y(f(4)),green,3)+A.map(([x,y])=>line(X(x),Y(y),X(x),Y(f(x)),gold,3,'5 3')).join(''))+A.map(([x,y])=>dot(X(x),Y(y),blue,6)).join('');
 s+=[0,3.6].map((x,i)=>dot(X(x),Y(f(x)),bg,9,green,3,i)).join('');
 return show(s,[['平方损失 J',fmt(sum(r.map(sq))/6,5)],['预测误差 ŷ − y',r.map(x=>fmt(x,2)).join('，')]],'蓝点表示三人的实际成绩，橙线标出预测题数和实际题数的差距。损失 J 等于三人的预测误差平方和除以 6。你可以拖动左端调整截距，拖动右端调整斜率。',(k,p)=>{let y=inv(p)[1];if(+k)o.w=clamp((y-o.b)/3.6,-1,2.5);else o.b=clamp(y,-1,5)},0,['填入最小二乘解',()=>{o.w=1;o.b=2/3}])
 };
 run.descent=(o,i)=>{
 let a=[o.start];for(let k=0;k<i;k++)a.push(a[k]-o.lr*a[k]);
 let t=a.at(-1),r=Math.max(5,Math.ceil(Math.max(...a.map(Math.abs)))),p=axis(-r,r,0,r*r*.55,64,18,490,244,4,4);
 const pts=a.map(x=>p.pt([x,x*x/2]));
 return show(p.grid+p.curve(x=>sq(x)/2)+path(pts,gold,1.6)+pts.map((v,j)=>dot(...v,j===i?gold:blue,j===i?8:4)).join(''),[['当前位置 w',fmt(t,5)],['J = w² / 2',fmt(t*t/2,6)],['下次移动 −ηw',fmt(-o.lr*t,5)]],'目标为 J(w) = w² / 2，梯度等于 w。每轮把 w 乘以 1 − η。纵轴会随发散的轨迹缩放。')
 };
 // QR 分解以两轮修正的 Gram-Schmidt 正交化求低阶最小二乘，避免构造正规方程。
 function poly(A,d){
 const Q=[],R=seq(d+1,()=>seq(d+1,()=>0)),coef=[];
 for(let k=0;k<=d;k++){
 let v=A.map(([x])=>x**k);for(let pass=0;pass<2;pass++)for(let j=0;j<k;j++){
 const t=sum(v.map((x,i)=>x*Q[j][i]));R[j][k]+=t;v=v.map((x,i)=>x-t*Q[j][i])
 }
 R[k][k]=Math.hypot(...v);Q.push(v.map(x=>x/R[k][k]))
 }
 for(let j=d;j>=0;j--){let u=sum(A.map((a,i)=>a[1]*Q[j][i]));for(let k=j+1;k<=d;k++)u-=R[j][k]*coef[k];coef[j]=u/R[j][j]}
 return x=>coef.reduceRight((a,b)=>a*x+b,0)
 }
 run.complexity=o=>{
 let p=axis(-1,1,-2,2,48,18,506,246,4,4),A=[.12,-.2,.25,-.13,.12,-.27,.03,.21,-.14,.1].map((e,i)=>{let x=-1+i*2/9;return [x,Math.sin(3*x)+e]}),B=seq(17,i=>{let x=-.96+.12*i;return [x,Math.sin(3*x)+.08*Math.cos(7*i)]}),f=poly(A,o.d),mse=D=>fmt(mean(D.map(([x,y])=>sq(f(x)-y))),5);
 return show(p.grid+p.frame(p.curve(f))+B.map(a=>dot(...p.pt(a),gold,4.5)).join('')+A.map(a=>dot(...p.pt(a),blue,6)).join(''),[['训练均方误差',mse(A)],['留出均方误差',mse(B)]],'每次重新求解带常数项的最小二乘。图中只画出 [−2, 2] 内的曲线，误差使用未截断预测。用来反复调参的留出点属于验证集。')
 };
 run.penalty=o=>{
 const p=axis(-5,5,-5,5,162,16,264,264,4,4),r=o.r,D=Math.hypot(3,1),opt=r>=(o.kind?D:4)?[3,1]:o.kind?[3*r/D,r/D]:r<=2?[r,0]:[(r+2)/2,(r-2)/2];
 let s=p.grid+seq(6,j=>dot(...p.pt([3,1]),'none',(j+1)*13.2,soft,.7)).join('');
 s+=o.kind?dot(...p.pt([0,0]),'none',26.4*r,green,2.6):path([[r,0],[0,r],[-r,0],[0,-r],[r,0]].map(p.pt),green);
 s+=dot(...p.pt([3,1]),blue,6)+dot(...p.pt(opt),gold,7);
 return show(s,[['受限最优解',opt.map(x=>fmt(x)).join('，')],['目标值',fmt(dist(opt,[3,1]))]],'目标为 (w₁ − 3)² + (w₂ − 1)²。灰圆是等高线，蓝点是无约束最优解，橙点是绿色区域内离它最近的点。')
 };
 run.logistic=o=>{
 let p=axis(-4,4,0,1,42,16,517,251,8,5),f=x=>sig(o.w*x+o.b),v=f(o.x),b=(Math.log(o.t/(1-o.t))-o.b)/o.w;
 let s=p.grid+p.curve(f)+line(p.X(-4),p.Y(o.t),p.X(4),p.Y(o.t),gold,2,'7 4')+(Math.abs(b)<=4?line(p.X(b),p.Y(0),p.X(b),p.Y(1),gold,2,'7 4'):'')+dot(...p.pt([o.x,v]),blue,7);
 return show(s,[['分数 wx + b',fmt(o.w*o.x+o.b)],['预测概率',fmt(v,4)],['类别',+(v>=o.t)],['分界点 x',o.w?fmt(b):'恒定预测']],'绿线为概率 σ(wx + b)，橙色横线为阈值。概率等于阈值时归入正类，负权重使正类区域朝左。')
 };
 run.metric=o=>{
 let sets=[[.95,1],[.87,1],[.82,0],[.72,1],[.63,0],[.56,1],[.42,1],[.22,0],[.15,0],[.09,0]],calc=t=>[1,0].map(c=>sets.filter(([a,y])=>a>=t&&y===c).length),[tp,fp]=calc(o.t),p=axis(0,1,0,1,323,20,239,239,5,5);
 let s=p.grid+line(...p.pt([0,0]),...p.pt([1,1]),soft,1,'5 4')+path([1,...sets.map(a=>a[0])].map(t=>{let [x,y]=calc(t);return p.pt([y/5,x/5])}))+dot(...p.pt([fp/5,tp/5]),gold,7);
 s+=label(105,65,'判正')+label(204,65,'判负')+label(30,124,'真正')+label(30,198,'真负');
 s+=[['TP',tp],['FN',5-tp],['FP',fp],['TN',5-fp]].map(([t,n],i)=>{let x=62+i%2*98,y=84+Math.floor(i/2)*75;return rect(x,y,88,68,i===0||i===3?'var(--mint)':'var(--warm)')+label(x+44,y+40,t+'  '+n,ink,18)}).join('');
 return show(s,[['查准率',tp+fp?fmt(tp/(tp+fp)):'未定义'],['查全率',fmt(tp/5)],['假正率',fmt(fp/5)],['F1',fmt(2*tp/(5+tp+fp))]],'橙点的横坐标是假正率，纵坐标是查全率。系统会拦截得分达到阈值的网站。下方各网站按风险分数从高到低排列，＋表示真实的钓鱼网站。<div class="scores">'+sets.map(([a,y])=>`<span class="${a>=o.t?'selected':''}">${y?'＋':'−'}${a}</span>`).join('')+'</div>')
 };

 run.knn=o=>{
 const p=axis(),a=o.pts,z=[o.x,o.y],nearest=x=>a.map((v,i)=>[dist(x,v),i]).sort((u,v)=>u[0]-v[0]).slice(0,o.k),vote=n=>sum(n.map(t=>a[t[1]][2])),N=nearest(z),pos=vote(N);
 const colors=[green,gold];let s='';
 for(let j=0;j<35;j++){
 let last=-1,b=0;
 for(let i=0;i<=70;i++){
 const c=i===70?-1:+(vote(nearest([(i+.5)/7,(j+.5)/7]))>o.k/2);
 if(c!==last){if(i)s+=rect(p.X(b/7),p.Y((j+1)/7),(i-b)*52/7+.2,7.36,colors[last],0,.135);last=c;b=i}
 }
 }
 s+=p.grid+N.map(([d,i])=>line(...p.pt(z),...p.pt(a[i]),ink,1.4,'4 4')).join('')+a.map((u,i)=>dot(...p.pt(u),colors[u[2]],8,bg,2,i)).join('')+dot(...p.pt(z),ink,12,bg,2,'query')+label(p.X(o.x),p.Y(o.y)+5,'★',bg,15);
 return show(s,[['绿 / 橙',o.k-pos+' / '+pos],['预测',pos>o.k/2?'橙类':'绿类'],['第 k 近距离',fmt(Math.sqrt(N.at(-1)[0]))]],'按欧氏距离排序，距离相同按添加顺序。色块取每个小网格中心的预测。最多放 32 个点。',(k,u)=>{
 const [x,y]=p.inv(u);if(k==='query'){o.x=x;o.y=y}else if(k==='new'){if(a.length<32)a.push([x,y,o.cls])}else a[k]=[x,y,a[k][2]]
 })
 };
 run.tree=o=>{
 const A=[['客流',['无人',0,2],['有客未满',4,0],['满座',2,4]],['菜系',['法餐',1,1],['意餐',1,1],['泰餐',2,2],['汉堡',2,2]],['饥饿',['是',5,2],['否',1,4]]][o.attr];
 const [key,...B]=A,ent=(u,v)=>-sum([u,v].map(x=>x?x/(u+v)*Math.log2(x/(u+v)):0)),cond=sum(B.map(([,u,v])=>(u+v)/12*ent(u,v)));
 let s=rect(223,16,154,69,'var(--mint)')+label(300,42,key,green,18)+label(300,67,'等 6  /  不等 6');
 B.forEach(([n,u,v],i)=>{let x=300+(i-(B.length-1)/2)*141;
 s+=line(300,85,x,146,soft)+rect(x-66,145,132,114,'var(--weak)')+label(x,171,n,ink,17)+rect(x-50,185,100,9,gold,0)+rect(x-50,185,100*u/(u+v),9,green,0)+label(x,216,'等 '+u+'  /  不等 '+v)+label(x,241,'熵 '+fmt(ent(u,v),4),green,15)});
 return show(s,[['父节点熵','1 bit'],['条件熵',fmt(cond,5)],['信息增益',fmt(1-cond,5)]],'条件熵按分支人数加权。每个括号里是该组标签的熵。<br>'+B.map(([,u,v])=>(u+v)+'/12 × ('+fmt(ent(u,v),4)+')').join(' + ')+' ≈ '+fmt(cond,4))
 };
 run.backprop=(o,i)=>{
 let {w,v,lr,x,y}=o;
 const forward=()=>{let h=sig(x*w),a=sig(h*v),loss=sq(a-y)/2,da=(a-y)*a*(1-a),dv=da*h,dw=da*v*h*(1-h)*x;return {h,a,loss,dv,dw,da}};
 const update=()=>{let {dv,dw}=forward();w-=lr*dw;v-=lr*dv};
 for(let j=0;j<Math.floor(i/4);j++)update();
 let {h,a,loss,dv,dw,da}=forward(),phase=i%4;
 let s=label(300,29,['前向传播','输出层求导','继续传回隐藏层','准备同时更新权重'][phase],ink,17);
 const pts=[['输入 x',x],['隐藏 h',h],['输出 a',a],['损失 J',loss]];
 for(let j=0;j<3;j++){
 let px=70+j*153;s+=line(px+43,118,px+110,118,green,2)+label(px+77,102,['w','v','比较 y'][j],green,15)+label(px+95,123,'›',green,24)
 }
 s+=pts.map(([t,n],j)=>{let x=70+j*153;return dot(x,118,'var(--mint)',45,green,1.4)+label(x,112,t,green)+label(x,135,fmt(n,5),ink,17)}).join('');
 if(phase>0)s+=label(366,196,'←  ∂J/∂v = '+fmt(dv,6),gold,17)+label(366,222,'输出净输入的导数 '+fmt(da,6),soft,14);
 if(phase>=2)s+=label(132,196,'←  ∂J/∂w = '+fmt(dw,6),gold,17);
 if(phase===3)s+=label(300,274,'更新后   w = '+fmt(w-lr*dw,5)+'      v = '+fmt(v-lr*dv,5),ink,17);
 return show(s,[['已更新',Math.floor(i/4)+' 次'],['当前 w',fmt(w,5)],['当前 v',fmt(v,5)],['损失',fmt(loss,6)]],'无偏置。h = σ(wx)，a = σ(vh)，J = (a − y)² / 2。两条梯度都使用本轮更新前的 v 和 w，每四步完成一次更新。')
 };
 run.conv=(o,i)=>{
 let {stride,p,f}=o,n=5+2*p,d=Math.floor((n-3)/stride)+1;
 let A=seq(n,y=>seq(n,x=>x<p||y<p||x>=n-p||y>=n-p?0:+(x-p>=2||y-p===3)));
 const K=seq(3,y=>seq(3,x=>f===2?1/9:(f===1?y:x)-1)),j=Math.min(i,d*d-1),u=j%d,v=Math.floor(j/d);
 const calc=(a,b)=>sum(K.flatMap((row,y)=>row.map((z,x)=>z*A[y+b*stride][x+a*stride]))),B=seq(d,y=>seq(d,x=>y*d+x<=j?fmt(calc(x,y),2):'·'));
 let s='';[A,K,B].forEach((M,k)=>{
 let l=M.length,w=Math.min(42,180/l),x=[104,305,497][k]-w*l/2,y=150-w*l/2;
 s+=label(x+w*l/2,34,['输入','卷积核','输出'][k],ink,17);
 M.forEach((row,b)=>row.forEach((z,a)=>{let hit=k===0?a>=u*stride&&a<u*stride+3&&b>=v*stride&&b<v*stride+3:k===1||a===u&&b===v;
 s+=rect(x+a*w,y+b*w,w-1,w-1,hit?k===2?'var(--warm)':'var(--mint)':'var(--aside)',2)+label(x+(a+.5)*w,y+(b+.5)*w+5,k===1&&f===2?'1/9':z,hit?green:soft,l>=5?13:16)}))
 });
 let terms=K.flatMap((row,y)=>row.map((z,x)=>A[y+v*stride][x+u*stride]*(f===2?1:z)));
 return show(s,[['输出尺寸',d+' × '+d],['行、列（从 1 起）',[v+1,u+1].join('，')],['窗口点积',fmt(calc(u,v),5)]],'按深度学习的互相关约定，不翻转核。每项均为同位置乘积。<br>('+terms.join(' + ').replaceAll('+ -','− ')+')'+(f===2?' / 9':'')+' = '+fmt(calc(u,v),5),null,d*d-1)
 };
 // 有界双变量坐标上升。每一对的方向保持 sum_i alpha_i y_i = 0。
 function softMargin(A,C){
 let alpha=A.map(()=>0),w=[0,0];
 for(let iter=0;iter<1800;iter++){
 let change=0;
 for(let i=0;i<A.length;i++)for(let j=0;j<i;j++){
 const [x,y,s]=A[i],[u,v,t]=A[j],b=-s*t;
 const lo=Math.max(-alpha[i],b>0?-alpha[j]:alpha[j]-C),hi=Math.min(C-alpha[i],b>0?C-alpha[j]:alpha[j]);
 const dx=(x-u)*s,dy=(y-v)*s,d=clamp((1+b-w[0]*dx-w[1]*dy)/Math.max(1e-16,dx*dx+dy*dy),lo,hi);
 alpha[i]+=d;alpha[j]+=d*b;w[0]+=d*dx;w[1]+=d*dy;change=Math.max(change,Math.abs(d))
 }
 if(change<1e-9)break
 }
 let free=[],lo=[],hi=[];
 A.forEach(([x,y,s],i)=>{let b=s-x*w[0]-y*w[1];if(alpha[i]>1e-6&&alpha[i]<C-1e-6)free.push(b);else if((alpha[i]<1e-6)===(s>0))lo.push(b);else hi.push(b)});
 return {alpha,w,b:free.length?mean(free):(Math.max(...lo)+Math.min(...hi))/2}
 }
 run.svm=o=>{
 const p=axis(),{alpha,w:[u,v],b}=softMargin(o.pts,o.C),D=Math.hypot(u,v);let s=p.grid;
 for(let a of [-1,0,1]){
 let coords=Math.abs(v)>Math.abs(u)?[[0,(a-b)/v],[10,(a-b-10*u)/v]]:[[(a-b)/u,0],[(a-b-5*v)/u,5]];
 if(D>1e-8)s+=p.frame(line(...p.pt(coords[0]),...p.pt(coords[1]),ink,a?1.5:2.8,a?'6 5':''))
 }
 s+=o.pts.map(([x,y,c],i)=>dot(...p.pt([x,y]),c<0?green:gold,8,alpha[i]>1e-6?ink:bg,alpha[i]>1e-6?2.8:1.5,i)).join('');
 let sl=sum(o.pts.map(([x,y,c])=>Math.max(0,1-c*(x*u+y*v+b))));
 return show(s,[['w',fmt(u)+', '+fmt(v)],['b',fmt(b)],['间隔宽度 2 / ‖w‖',D>1e-8?fmt(2/D):'未定义'],['松弛量之和',fmt(sl)]],'绿点为 −1，橙点为 +1。用成对坐标上升数值求解线性软间隔对偶。深色圈标出乘子大于 10⁻⁶ 的样本。<br>α ≈ ['+alpha.map(t=>fmt(t)).join(', ')+']',(k,u)=>{if(k!=='new')o.pts[k]=[...p.inv(u),o.pts[k][2]]})
 };
 run.kernel=o=>{
 const A=seq(18,i=>{let t=2*Math.PI*(i%9)/9,r=i<9?.6+.19*(i%5):2.1+.16*(i%4);return [r*Math.cos(t),r*Math.sin(t),+(i>=9)]}),p=axis(-3,3,-3,3,37,24,237,237,4,4),q=axis(-3,3,0,9,337,24,237,237,4,3);
 let s=p.grid+q.grid+dot(...p.pt([0,0]),'none',o.r*237/6,ink,2)+line(...q.pt([-3,o.r**2]),...q.pt([3,o.r**2]),ink,2);
 let n=0;for(let [x,y,c] of A){let z=x*x+y*y;let right=(z>=o.r**2)===!!c;if(!right)n++;
 s+=[p.pt([x,y]),q.pt([x,z])].map(v=>dot(...v,c?gold:green,6,right?bg:ink,2)).join('')}
 return show(s,[['平面分界半径',o.r],['新坐标 z 的阈值',fmt(sq(o.r))],['错分',n+' / 18']],'增加特征 z = x² + y²，并用 z ≥ r² 预测橙类。深边圈出错分样本。右图只画出新空间的 (x, z) 两维。')
 };

 run.bayes=(o,i)=>{
 let a=o.a,V=[2,3,3,2,2],A=[[9,2,3,3,3],[5,3,1,4,3]],s=label(300,27,['先验概率','乘入晴','再乘入凉','再乘入高湿','再乘入有风','归一化'][i],ink,18),scores=[];
 ['先验','晴','凉','高湿','有风'].forEach((t,j)=>s+=label(133+98*j,65,t));
 A.forEach((arr,k)=>{
 let y=79+k*62;s+=label(41,y+31,k?'不适合':'适合',k?gold:green,15);
 let score=1;
 arr.forEach((n,j)=>{let u=133+98*j,r=j?n+a:n,b=j?arr[0]+V[j]*a:14;
 if(i>=j)score*=r/b;s+=rect(u-45,y,90,48,j<=i?k?'var(--warm)':'var(--mint)':'var(--aside)')+label(u,y+29,fmt(r)+'/'+fmt(b),i>=j?ink:soft,15)});
 scores.push(score)
 });
 let ratio=scores[0]/sum(scores);
 s+=rect(46,220,508,18,gold,0)+rect(46,220,508*ratio,18,green,0)+label(300,267,'两类当前得分之比（绿色为适合）');
 return show(s,[['正类得分',fmt(scores[0],6)],['负类得分',fmt(scores[1],6)],['最终正类后验',i===5?fmt(ratio,6):'待归一化']],'先验按观测频率固定。若启用平滑，给各候选取值加 α，四个特征依次有 3、3、2、2 种取值。')
 };
 spec.splice(spec.findIndex(s=>s.id==='bayes')+1,0,{id:'em',ch:19,title:'两枚硬币的正面率',ask:'每组实验中，实验员随机选一枚硬币，连续投掷十次。他只记下正面的次数，没记选了哪枚硬币。如果 EM 算法起初给两枚硬币设定的正面概率相同，它更新几轮后能区分两枚硬币吗？',init:{a:.6,b:.5},inputs:[['a','A 初值',.05,.95,.01],['b','B 初值',.05,.95,.01]],max:30});
 run.em=(o,i)=>{
 let {a,b}=o,h=[5,9,8,4,7],r=null,HA,HB,N;
 const like=(x,t)=>t**x*(1-t)**(10-x);
 for(let j=1;j<=i;j++){
 if(j%2){r=h.map(x=>like(x,a)/(like(x,a)+like(x,b)));HA=sum(h.map((x,k)=>x*r[k]));HB=sum(h)-HA;N=10*sum(r)}
 else{a=HA/N;b=HB/(50-N)}
 }
 let s=label(300,27,i?(i%2?'E 步 · 估计归属':'M 步 · 用刚才的归属更新正面率'):'五组实验 · 先验各半',ink,18);
 h.forEach((x,k)=>{let y=57+k*42;s+=label(74,y+18,'第 '+(k+1)+' 组  '+x+' 正')+rect(143,y,308,23,r?gold:faint,0);
 if(r)s+=rect(143,y,308*r[k],23,green,0)+label(520,y+18,fmt(r[k],5),ink,16)});
 let ll=sum(h.map(x=>Math.log((like(x,a)+like(x,b))/2)));
 return show(s,[['A 正面率',fmt(a,5)],['B 正面率',fmt(b,5)],['对数似然',fmt(ll,4)]],'绿条长度和右列数值均表示最近 E 步中 A 的责任度。似然以每组有序记录计算，省去与参数无关的组合系数。'+(r?'<br>A 的期望正面数 / 抛掷数 = '+fmt(HA)+' / '+fmt(N)+'，B 为 '+fmt(HB)+' / '+fmt(50-N)+'。':''))
 };
 run.boost=(o,i)=>{
 let X=[1,3,5],Y=[-1,1,-1],weights=[1/3,1/3,1/3],F=[0,0,0],weak;
 for(let k=1;k<=i;k++){
 weak=null;
 for(let t of o.n?[4,2,0]:[2,4,0])for(let s of [1,-1]){
 let h=X.map(x=>x>t?s:-s),err=sum(weights.filter((w,j)=>h[j]!==Y[j]));
 if(!weak||err<weak.err-1e-12)weak={t,s,h,err}
 }
 const {h,err}=weak;weak.a=.5*Math.log((1-err)/err);
 weights=weights.map((w,j)=>w*Math.exp(-weak.a*Y[j]*h[j]));const Z=sum(weights);weights=weights.map(w=>w/Z);F=F.map((x,j)=>x+weak.a*h[j])
 }
 let s=label(300,25,'柱高表示下一轮的样本权重',ink,17)+line(40,211,555,211);
 X.forEach((x,j)=>{let l=120+j*180,y=211-235*weights[j];
 s+=rect(l-36,y,72,211-y,Y[j]>0?gold:green,0)+label(l,y-10,fmt(weights[j],4),ink,16)+label(l,236,'x = '+x+'　y = '+(Y[j]>0?'+1':'−1'))+label(l,272,'累计 '+fmt(F[j],4),ink,16)});
 if(weak&&weak.t)s+=line(120+90*(weak.t-1),43,120+90*(weak.t-1),218,ink,2,'6 5');
 return show(s,[['本轮加权错误率',weak?fmt(weak.err,5):'—'],['投票权 α',weak?fmt(weak.a,4):'—'],['合成预测',F.map(x=>Math.abs(x)<1e-10?'平':x>0?'+':'−').join('，')]],weak?'本轮树桩在 x '+(weak.s>0?'&gt;':'≤')+' '+weak.t+' 时判正，其余判负。枚举两个间隙、左侧外部切点和两种方向，外部切点允许常量预测。指数更新再归一化，累计分数为各轮 αh(x) 之和。':'三点等权。每一轮重新计算树桩的加权错误率。分数相同时显示“平”。')
 };
 run.kmeans=(o,i)=>{
 const p=axis(),A=o.pts,colors=[green,gold,blue,'#b378aa'];let C=o.centers.slice(0,o.k),g=null,j=0,limit=20;
 for(;j<i;j++){
 if(j%2===0){
 let z=A.map(a=>{let d=C.map(c=>dist(a,c));return d.indexOf(Math.min(...d))});
 if(g&&g.every((x,k)=>x===z[k])){limit=j+1;break}
 g=z
 }else C=C.map((c,k)=>{let m=A.filter((a,t)=>g[t]===k);return m.length?[0,1].map(t=>mean(m.map(a=>a[t]))):c})
 }
 let s=p.grid+A.map((a,k)=>(g?line(...p.pt(a),...p.pt(C[g[k]]),colors[g[k]],1.1,'3 3'):'')+dot(...p.pt(a),g?colors[g[k]]:soft,6)).join('');
 C.forEach((a,k)=>{let [x,y]=p.pt(a);s+=line(x-10,y,x+10,y,colors[k],4)+line(x,y-10,x,y+10,colors[k],4)+dot(x,y,'transparent',13,colors[k],2,k)});
 return show(s,[['当前阶段',limit<20?'分组已稳定':!i?'尚未分配':i%2?'分配给最近中心':'更新各簇均值'],['簇内平方和',g?fmt(sum(A.map((a,t)=>dist(a,C[g[t]]))),4):'—']],'中心 '+C.map(a=>'('+a.map(x=>fmt(x,2)).join(', ')+')').join('　')+'。距离相同取靠前的中心，空簇保留原位。拖动会重新开始。',(k,u)=>{if(k!=='new')o.centers[k]=p.inv(u)},limit)
 };
 run.density=o=>{
 const A=[[1.2,2],[1.6,2.7],[2,2],[2.6,2.5],[2.6,1.5],[3.4,2.2],[4.5,2.5],[5.8,2.5],[6.6,3],[7.2,3.4],[7,2.2],[7.8,2.6],[8.3,3],[8.6,2.3],[5,.55],[2,4.5]],p=axis(0,10,0,5,45,16,520,260);
 const N=A.map(a=>A.map((b,i)=>dist(a,b)<=o.r*o.r+1e-10?i:-1).filter(i=>i>=0)),core=N.map(m=>m.length>=o.n),g=A.map(()=>-1);
 let K=0;
 for(let i=0;i<A.length;i++)if(core[i]&&g[i]<0){
 let q=[i];g[i]=K;for(let k=0;k<q.length;k++)for(let j of N[q[k]])if(g[j]<0){g[j]=K;if(core[j])q.push(j)}
 K++
 }
 const idx=o.i-1;
 let s=p.grid+p.frame(dot(...p.pt(A[idx]),'none',52*o.r,ink,1.5))+A.map((a,i)=>{
 const [x,y]=p.pt(a),c=g[i]<0?soft:[green,gold,blue,'#af67a2','#569ca3','#ba5850'][g[i]%6];
 return dot(x,y,core[i]?c:bg,7,c,2.6)+label(x,y-12,i+1,ink,13)
 }).join('');
 return show(s,[['簇数',K],['核心点',core.filter(Boolean).length],['噪声',g.filter(i=>i<0).length],['邻域点数',N[idx].length]],'实心是核心点，彩色空心是边界点，灰色空心是噪声。同属多簇边界的点归给先扩展的簇。第 '+o.i+' 点的邻域含 '+N[idx].map(i=>i+1).join('、')+' 号。')
 };
 run.pca=o=>{
 const p=axis(-5,5,-2.5,2.5,45,20,510,255,10,5),A=[[3,2],[3.7,.7],[1,1.7],[1.8,-.2],[-3,-2],[-3.7,-.7],[-1,-1.7],[-1.8,.2]],t=o.deg*Math.PI/180,u=[Math.cos(t),Math.sin(t)],y=A.map(([a,b])=>u[0]*a+u[1]*b),v=mean(y.map(sq));
 let s=p.grid+p.frame(line(...p.pt(u.map(x=>-6*x)),...p.pt(u.map(x=>6*x)),ink,2));
 let err=0;
 A.forEach((a,i)=>{let b=u.map(x=>x*y[i]);err+=dist(a,b)/A.length;
 s+=p.frame(line(...p.pt(a),...p.pt(b),gold,1.6,'4 3')+dot(...p.pt(b),gold,4))+dot(...p.pt(a),green,6)});
 let opt=Math.atan2(2*sum(A.map(([x,y])=>x*y)),sum(A.map(([x,y])=>x*x-y*y)))*90/Math.PI;
 return show(s,[['投影方差',fmt(v,4)],['平均重构误差',fmt(err,4)],['两者之和',fmt(err+v,4)]],'绿色数据已经中心化。橙点是正交投影，虚线表示重构误差向量。方差按样本数 N 归一化。主轴用二阶矩阵最大特征值对应方向计算。',null,0,['对齐第一主轴',()=>o.deg=opt])
 };
 const scene=(s,desc)=>`<svg viewBox="0 0 600 310" role="img" aria-label="${esc(desc)}">${s}</svg>`;
 let stops=[];
 function mount(el){
 let d=spec.find(t=>t.id===el.dataset.lab);if(!d)return;
 const find=s=>el.querySelector(s),viz=find('.viz'),controls=find('.knobs');
 let o=structuredClone(d.init),i=0,timer=null,result,grab=null;
 function stop(){clearInterval(timer);timer=null}
 stops.push(stop);
 controls.innerHTML=d.inputs.map(([k,t,a,b,c])=>`<label><span>${t} <output></output></span>${Array.isArray(a)?`<select data-key="${k}">${a.map((v,i)=>`<option value="${i}">${v}</option>`).join('')}</select>`:`<input aria-label="${t}" data-key="${k}" type="range" min="${a}" max="${b}" step="${c}">`}</label>`).join('');
 function draw(){
 result=run[d.id](o,i);
 const max=result.limit??d.max;if(i>=max)stop();
 viz.innerHTML=scene(result.s,d.title);viz.classList.toggle('dragzone',!!result.drag);
 controls.querySelectorAll('[data-key]').forEach(e=>{const v=o[e.dataset.key];e.value=v;e.parentElement.querySelector('output').textContent=e.tagName==='SELECT'?'':fmt(v,4)});
 find('.labstats').innerHTML=result.stats.map(([k,v])=>`<div><small>${k}</small><b>${v}</b></div>`).join('');
 find('.labnote').innerHTML=result.note;
 const op=(a,t,dis=false,cls='ghost')=>`<button data-op="${a}" class="${cls}" ${dis?'disabled':''}>${t}</button>`;
 find('.labactions').innerHTML=(d.max?op('back','上一步',!i)+op('step','单步',i>=max,'primary')+op('play',timer?'暂停':'自动',i>=max)+`<small>第 ${i} 步</small>`:'')+(result.custom?op('extra',result.custom[0]):'')+op('reset','重置',false,'plain')
 }
 controls.oninput=e=>{if(!e.target.dataset.key)return;stop();o[e.target.dataset.key]=+e.target.value;i=0;draw()};
 find('.labactions').onclick=e=>{let act=e.target.dataset.op;if(!act)return;
 if(act==='play'&&!timer){timer=setInterval(()=>{i++;draw()},1050);draw();return}
 stop();if(act==='step')i++;if(act==='back')i--;if(act==='reset'){o=structuredClone(d.init);i=0}if(act==='extra')result.custom[1]();draw()
 };
 function move(e,k){
 const svg=viz.firstElementChild,p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 stop();result.drag(k,[p.x,p.y]);i=0;draw()
 }
 viz.onpointerdown=e=>{
 if(!result.drag)return;
 const k=e.target.dataset.drag;
 if(k==null){if(d.id==='knn')move(e,'new');return}
 grab=k;viz.setPointerCapture(e.pointerId);e.preventDefault()
 };
 viz.onpointermove=e=>{if(grab!=null)move(e,grab)};
 viz.onpointercancel=viz.onlostpointercapture=viz.onpointerup=()=>grab=null;
 draw()
 }
 return {spec,run,scene,softMargin,poly,mount,stop(){stops.forEach(fn=>fn());stops=[]}}
})();
function labList(){return experiment.spec}
function stopLabs(){experiment.stop()}
function mountLabs(){$$('.lab[data-lab]').forEach(experiment.mount)}
function labBox(id){
 const d=labList().find(t=>t.id===id);if(!d)return '';
 return `<div class="lab panel" data-lab="${id}"><div class="row between"><span class="kicker">${ico('flask-conical',15)}　交互实验</span>${route==='lab'?'':link('单独打开','lab/'+id,'maximize-2','plain')}</div>
 <h3>${d.title}</h3><p>${d.ask}</p><div class="viz"></div><div class="labstats"></div><div class="knobs"></div>
 <div class="row wrap labactions"></div><div class="labnote"></div></div>`
}
function labPage(){
 const d=labList().find(t=>t.id===arg);if(!d)return labsPage();let c=chapter(d.ch);
 return `<div class="labfocus"><div class="row between wrap">${link('全部实验','labs','arrow-left','plain') }${link('第 '+d.ch+' 章 · 回到原理',toSection(d.ch,Math.max(0,c?.sections.findIndex(s=>s.lab===d.id)||0)),'book-open','plain')}</div>${labBox(d.id)}<div class="row between space">${link('本章习题','quiz/chapter/'+d.ch,'notebook-pen') }${link('下一个实验','lab/'+labList()[(labList().indexOf(d)+1)%labList().length].id,'arrow-right','primary')}</div></div>`
}
function labsPage(){
 return head('交互实验室','算法实验','你可以改变输入或参数，观察计算结果怎样变化。每个实验都附有对应的课文链接。')+`<div class="lablist grid3">${labList().map(d=>`<a class="panel" href="#lab/${d.id}"><div class="preview">${experiment.scene(experiment.run[d.id](structuredClone(d.init),d.max?1:0).s,d.title)}</div><div class="kicker">CH ${pad(d.ch)}　/　${d.max?'逐步计算':'参数探索'}</div><div class="row between"><h3>${d.title}</h3>${ico('arrow-up-right',17)}</div></a>`).join('')}</div>`
}
