/* Anna's hummingbird: Yuki's unmodified exported PNG frames. Loaded only after three taps. */
(function () {
  "use strict";
  var base = "images/hummingbird/";
  var f = [
    base+"hummingbird-01-cruise.png", base+"hummingbird-02-wing-up.png",
    base+"hummingbird-03-wing-mid.png", base+"hummingbird-04-wing-down.png",
    base+"hummingbird-05-wing-mid-return.png", base+"hummingbird-06-hover-tilt.png",
    base+"hummingbird-07-hover-tilt-down.png", base+"hummingbird-08-hover-tilt-mid.png",
    base+"hummingbird-09-hover-tilt-mid-return.png", base+"hummingbird-10-cruise-down.png"
  ];
  var flowerSrc = base+"fuchsia-hover.png";
  var cycles = {cruise:[f[0],f[9]],hover:[f[1],f[2],f[3],f[4]],tilt:[f[5],f[7],f[6],f[8]]};
  var KEY="ienn-home-hummingbird-v1", busy=false, memory=false;
  function seen(){try{return memory||sessionStorage.getItem(KEY)==="1";}catch(e){return memory;}}
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function smooth(v){v=clamp(v);return v*v*(3-2*v);}
  function overlap(a,b,p){return a.left<b.right+p&&a.right>b.left-p&&a.top<b.bottom+p&&a.bottom>b.top-p;}
  function image(src){
    var im=document.createElement("img");im.alt="";im.src=src;im.draggable=false;
    im.style.cssText="position:absolute;left:0;top:0;display:block;pointer-events:none;image-rendering:pixelated;max-width:none;margin:0;padding:0;";
    return im;
  }
  function play(){
    if(busy||seen())return;
    busy=true;
    Promise.all(f.concat([flowerSrc]).map(function(src){
      return new Promise(function(resolve,reject){var im=new Image();im.onload=resolve;im.onerror=reject;im.src=src;});
    })).then(function(){
      var header=document.querySelector("header");
      if(!header){busy=false;return;}
      var hr=header.getBoundingClientRect();
      var size=innerWidth<700?48:60,unit=size/20;
      var mq=matchMedia("(prefers-reduced-motion: reduce)"),reduced=mq.matches;
      var topPad=reduced?2:14, bottomPad=reduced?2:5;
      var laneHeight=size+topPad+bottomPad;
      if(hr.bottom<0||hr.bottom+laneHeight>innerHeight){busy=false;return;}

      // The homepage has no permanent empty hero. Open a temporary lane only for this flight.
      var lane=document.createElement("div");
      lane.id="ienn-hummingbird-lane";
      lane.setAttribute("aria-hidden","true");
      lane.style.cssText="position:relative;display:block;overflow:hidden;pointer-events:none;z-index:90;margin:0;padding:0;height:0;";
      var bird=document.createElement("div");
      bird.id="ienn-hummingbird";bird.setAttribute("aria-hidden","true");
      bird.dataset.art="yuki";bird.dataset.mode=reduced?"still":"flight";
      bird.style.cssText="position:absolute;left:0;top:0;pointer-events:none;visibility:hidden;";
      bird.style.width=size+"px";bird.style.height=size+"px";
      var sprite=image(reduced?f[1]:f[0]);
      sprite.style.width=size+"px";sprite.style.height=size+"px";bird.appendChild(sprite);
      var flower=image(flowerSrc);
      flower.style.width=(7*unit)+"px";flower.style.height=(10*unit)+"px";flower.style.opacity="0";
      lane.appendChild(flower);lane.appendChild(bird);
      header.insertAdjacentElement("afterend",lane);

      var w=lane.clientWidth,wide=innerWidth>900;
      var hx=Math.round(w*.5-size*.68),hy=topPad;
      var startX=wide?Math.max(-size-2,hx-360):-size-2;
      var endX=wide?Math.min(w+2,hx+360):w+2;
      flower.style.transform="translate("+((hx+21*unit))+"px,"+((hy+6*unit))+"px)";

      var selector='a[href],button,[role="button"],[role="link"],input,select,textarea,summary,[tabindex]:not([tabindex="-1"]),.ps-btn';
      var text=[];
      var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n;
      // Collect text once; coordinates are refreshed through the lane's position in the document below.
      function collectObstacles(){
        var out=[];
        document.querySelectorAll(selector).forEach(function(e){
          var r=e.getBoundingClientRect(),s=getComputedStyle(e);
          if(r.width&&r.height&&s.display!=="none"&&s.visibility!=="hidden"&&Number(s.opacity)!==0)out.push({r:r,p:6});
        });
        return out;
      }
      while((n=walker.nextNode())){
        if(n.textContent.trim()&&n.parentElement&&!n.parentElement.closest("script,style,noscript,.sr-only"))text.push(n);
      }
      function textObstacles(){
        var out=[],lr=lane.getBoundingClientRect();
        text.forEach(function(t){
          if(!t.isConnected)return;
          var range=document.createRange();range.selectNodeContents(t);
          Array.prototype.forEach.call(range.getClientRects(),function(r){
            if(r.width&&r.height&&r.bottom>lr.top&&r.top<lr.bottom)out.push({r:r,p:0});
          });
        });
        return out;
      }

      var done=false,begin=null,start=null,closeStart=null,raf=0,initialTop=null;
      var openMs=reduced?0:220,closeMs=reduced?0:220;
      function finish(){
        if(done)return;done=true;
        cancelAnimationFrame(raf);
        lane.remove();
        window.removeEventListener("resize",finish);
        document.removeEventListener("visibilitychange",visibility);
        busy=false;
      }
      function visibility(){if(document.hidden)finish();}
      window.addEventListener("resize",finish);
      document.addEventListener("visibilitychange",visibility);

      function paint(t){
        var x=hx,y=hy,src=f[1],opacity=1,fo=0;
        if(reduced){
          opacity=t<1500?1:1-clamp((t-1500)/400);
        }else if(t<1400){
          var p=1-Math.pow(1-t/1400,1.65);
          x=startX+(hx-startX)*p;
          y=hy+3*(1-p)-8*Math.sin(Math.PI*p);
          src=cycles.cruise[Math.floor(t/70)%cycles.cruise.length];
          if(wide)opacity=smooth(t/250);
        }else if(t<3100){
          var local=t-1400;
          y=hy-2*(1-Math.cos(2*Math.PI*local/1700))/2;
          fo=Math.min(clamp(local/180),clamp((3100-t)/180));
          var c=t<2100?cycles.hover:cycles.tilt;
          if(t>=2100){x=hx+2*smooth((t-2100)/250);local=t-2100;}
          src=c[Math.floor(local/70)%c.length];
        }else{
          var q=clamp((t-3100)/1400),e=Math.pow(q,1.45);
          x=hx+2+(endX-hx-2)*e;
          y=hy-12*Math.sin(Math.PI*e/2);
          src=cycles.cruise[Math.floor((t-3100)/70)%cycles.cruise.length];
          if(wide)opacity=1-smooth((t-4200)/300);
        }
        bird.style.transform="translate("+x+"px,"+y+"px)";
        bird.style.opacity=String(opacity);bird.style.visibility="visible";
        if(sprite.getAttribute("src")!==src)sprite.setAttribute("src",src);
        flower.style.opacity=String(fo);
        var br=bird.getBoundingClientRect(),lr=lane.getBoundingClientRect();
        var visible={left:Math.max(br.left,lr.left,0),right:Math.min(br.right,lr.right,innerWidth),top:br.top,bottom:br.bottom};
        var check=collectObstacles().concat(textObstacles());
        var flowerRect=flower.getBoundingClientRect();
        for(var i=0;i<check.length;i++){
          var o=check[i];
          if(visible.right>visible.left&&overlap(visible,o.r,o.p))return false;
          if(fo>0&&overlap(flowerRect,o.r,o.p))return false;
        }
        return true;
      }

      function tick(now){
        if(done)return;
        if(begin===null)begin=now;
        if(closeStart!==null){
          var cp=closeMs?clamp((now-closeStart)/closeMs):1;
          lane.style.height=(laneHeight*(1-smooth(cp)))+"px";
          if(cp>=1){finish();return;}
          raf=requestAnimationFrame(tick);return;
        }
        var op=openMs?clamp((now-begin)/openMs):1;
        lane.style.height=(laneHeight*smooth(op))+"px";
        if(op<1){raf=requestAnimationFrame(tick);return;}
        if(start===null){
          var lr=lane.getBoundingClientRect();
          var area={left:lr.left,right:lr.right,top:lr.top,bottom:lr.bottom};
          var blocked=collectObstacles().concat(textObstacles()).some(function(o){
            return o.r.bottom>lr.top&&o.r.top<lr.bottom&&overlap(area,o.r,0);
          });
          if(blocked){finish();return;}
          start=now;memory=true;
          try{sessionStorage.setItem(KEY,"1");}catch(e){}
        }
        if(mq.matches&&!reduced){reduced=true;bird.dataset.mode="still";start=now;closeMs=0;}
        var t=now-start;
        if(t>=(reduced?1900:4500)){
          bird.style.visibility="hidden";flower.style.opacity="0";closeStart=now;
          raf=requestAnimationFrame(tick);return;
        }
        if(!paint(t)){finish();return;}
        raf=requestAnimationFrame(tick);
      }
      raf=requestAnimationFrame(tick);
    }).catch(function(){busy=false;});
  }
  window.iennHummingbirdPlay=play;
  if(window.iennHummingbirdPending){window.iennHummingbirdPending=false;play();}
})();
