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
      var siteNav=header.querySelector(".site-nav");
      var about=header.querySelector(".about-top");
      if(siteNav){
        var toggle=siteNav.querySelector(".site-nav-toggle");
        about=(toggle&&toggle.getBoundingClientRect().width>0)?toggle:siteNav.querySelector(".site-nav-list");
      }
      var slogan=header.querySelector(".hdr-slogan");
      var ar=about?about.getBoundingClientRect():hr;
      var sr=slogan?slogan.getBoundingClientRect():hr;
      if(hr.bottom<=0||sr.bottom<=0){busy=false;return;}

      var w=document.documentElement.clientWidth,wide=innerWidth>900;
      var hx=Math.round(w*.5-size*.7);
      var startX=wide?Math.max(-size-2,hx-360):-size-2;
      var endX=wide?Math.min(w+2,hx+360):w+2;
      var selector='a[href],button,[role="button"],[role="link"],input,select,textarea,summary,[tabindex]:not([tabindex="-1"]),.ps-btn';
      var gap=3;

      function collectObstacles(){
        var out=[];
        document.querySelectorAll(selector).forEach(function(e){
          var r=e.getBoundingClientRect();
          if(!r.width||!r.height||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return;
          var s=getComputedStyle(e);
          if(s.display!=="none"&&s.visibility!=="hidden"&&Number(s.opacity)!==0)out.push(r);
        });
        return out;
      }
      function rect(x,y,width,height){return {left:x,top:y,right:x+width,bottom:y+height};}
      function clipped(b){
        return {left:Math.max(b.left,0),right:Math.min(b.right,w),top:b.top,bottom:b.bottom};
      }
      function clear(b,obs,padding){
        b=clipped(b);
        if(b.right<=b.left)return true;
        if(b.top<0||b.bottom>innerHeight)return false;
        for(var i=0;i<obs.length;i++)if(overlap(b,obs[i],padding))return false;
        return true;
      }

      // Hover across the tagline, above the site navigation. Entry comes in lower on the left and rises around the navigation.
      var logo=header.querySelector(".logo");
      var upper=logo?logo.getBoundingClientRect().bottom:hr.top;
      var hoverAbsolute=ar.top-size-gap-1;
      var room=Math.max(0,hoverAbsolute-(upper+gap));
      var rise=Math.min(12,Math.max(0,room-2));
      var dip=0;
      var hy=hoverAbsolute-hr.top;

      function state(t,isReduced){
        var x=hx,y=hy,src=f[1],opacity=1,fo=0;
        if(isReduced){
          opacity=t<1500?1:1-clamp((t-1500)/400);
        }else if(t<1400){
          var p=1-Math.pow(1-t/1400,1.65);
          x=startX+(hx-startX)*p;
          var transition=Math.max(70,size*1.5);
          var near=ar.left-size-gap;
          var lower=smooth((near-x)/transition);
          y=hy+dip*lower-Math.min(3,rise)*Math.sin(Math.PI*p)*(1-lower);
          src=cycles.cruise[Math.floor(t/70)%cycles.cruise.length];
          if(wide)opacity=smooth(t/250);
        }else if(t<3100){
          var local=t-1400;
          y=hy-Math.min(2,rise)*(1-Math.cos(2*Math.PI*local/1700))/2;
          fo=Math.min(clamp(local/180),clamp((3100-t)/180));
          var c=t<2100?cycles.hover:cycles.tilt;
          if(t>=2100){x=hx+2*smooth((t-2100)/250);local=t-2100;}
          src=c[Math.floor(local/70)%c.length];
        }else{
          var q=clamp((t-3100)/1400),e=Math.pow(q,1.45);
          x=hx+2+(endX-hx-2)*e;
          y=hy-rise*Math.sin(Math.PI*e/2);
          src=cycles.cruise[Math.floor((t-3100)/70)%cycles.cruise.length];
          if(wide)opacity=1-smooth((t-4200)/300);
        }
        return {x:x,y:y,src:src,opacity:opacity,fo:fo};
      }
      function safe(s,obs,top,padding){
        if(!clear(rect(s.x,top+s.y,size,size),obs,padding))return false;
        if(s.fo>0&&!clear(rect(hx+21*unit,top+hy+6*unit,7*unit,10*unit),obs,padding))return false;
        return true;
      }
      var initial=collectObstacles();
      function preflight(isReduced){
        for(var t=0;t<(isReduced?1900:4500);t+=20){
          if(!safe(state(t,isReduced),initial,hr.top,1))return false;
        }
        return true;
      }
      var found=false;
      var choices=reduced?[0]:[36,28,20,12,6,0];
      for(var ci=0;ci<choices.length;ci++){
        dip=choices[ci];
        if(preflight(reduced)){found=true;break;}
      }
      if(!found){busy=false;return;}

      // Out-of-flow overlay: no space is added to the page.
      var overlay=document.createElement("div");
      overlay.id="ienn-hummingbird-overlay";
      overlay.setAttribute("aria-hidden","true");
      overlay.style.cssText="position:fixed;left:0;top:0;display:block;overflow:hidden;pointer-events:none;z-index:100;margin:0;padding:0;border:0;background:transparent;";
      overlay.style.width=w+"px";overlay.style.height=innerHeight+"px";

      var bird=document.createElement("div");
      bird.id="ienn-hummingbird";bird.setAttribute("aria-hidden","true");
      bird.dataset.art="yuki";bird.dataset.mode=reduced?"still":"flight";
      bird.style.cssText="position:absolute;left:0;top:0;pointer-events:none;";
      bird.style.width=size+"px";bird.style.height=size+"px";
      var sprite=image(reduced?f[1]:f[0]);
      sprite.style.width=size+"px";sprite.style.height=size+"px";bird.appendChild(sprite);
      var flower=image(flowerSrc);
      flower.style.width=(7*unit)+"px";flower.style.height=(10*unit)+"px";flower.style.opacity="0";
      overlay.appendChild(flower);overlay.appendChild(bird);

      var done=false,start=null,raf=0;
      function finish(){
        if(done)return;done=true;
        cancelAnimationFrame(raf);
        overlay.remove();
        window.removeEventListener("resize",finish);
        document.removeEventListener("visibilitychange",visibility);
        busy=false;
      }
      function visibility(){if(document.hidden)finish();}
      function paint(t){
        var s=state(t,reduced),top=header.getBoundingClientRect().top;
        // Keep the decorative overlay aligned with the sticky header when the page scrolls.
        bird.style.transform="translate("+s.x+"px,"+(top+s.y)+"px)";
        bird.style.opacity=String(s.opacity);
        if(sprite.getAttribute("src")!==s.src)sprite.setAttribute("src",s.src);
        flower.style.transform="translate("+(hx+21*unit)+"px,"+(top+hy+6*unit)+"px)";
        flower.style.opacity=String(s.fo);
        return safe(s,collectObstacles(),top,0);
      }
      function tick(now){
        if(done)return;
        if(start===null)start=now;
        if(mq.matches&&!reduced){reduced=true;bird.dataset.mode="still";start=now;}
        var t=now-start;
        if(t>=(reduced?1900:4500)){finish();return;}
        if(!paint(t)){finish();return;}
        raf=requestAnimationFrame(tick);
      }
      document.body.appendChild(overlay);
      window.addEventListener("resize",finish);
      document.addEventListener("visibilitychange",visibility);
      memory=true;
      try{sessionStorage.setItem(KEY,"1");}catch(e){}
      paint(0);
      raf=requestAnimationFrame(tick);
    }).catch(function(){busy=false;});
  }
  window.iennHummingbirdPlay=play;
  if(window.iennHummingbirdPending){window.iennHummingbirdPending=false;play();}
})();
