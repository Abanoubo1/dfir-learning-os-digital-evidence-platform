
(function(){
  if(window.Chart) return;
  window.Chart = function(canvas, config){
    this.canvas = canvas;
    this.ctx = canvas && canvas.getContext ? canvas.getContext("2d") : null;
    this.config = config || {};
    this.data = this.config.data || {labels:[],datasets:[{data:[]}]};
    this.update = () => draw(this);
    draw(this);
  };
  function draw(chart){
    const ctx=chart.ctx;if(!ctx)return;
    const c=chart.canvas, w=c.clientWidth||c.width||600, h=c.height||220;
    c.width=w;c.height=h;
    ctx.clearRect(0,0,w,h);
    const pad=34, data=(chart.data.datasets&&chart.data.datasets[0]&&chart.data.datasets[0].data)||[];
    const labels=chart.data.labels||[];
    ctx.strokeStyle="rgba(139,148,158,.5)";
    ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(pad,pad);ctx.lineTo(pad,h-pad);ctx.lineTo(w-pad,h-pad);ctx.stroke();
    if(!data.length)return;
    const max=100,min=0, step=(w-pad*2)/Math.max(1,data.length-1);
    ctx.beginPath();ctx.lineWidth=3;ctx.strokeStyle="#58A6FF";
    data.forEach((v,i)=>{const x=pad+i*step;const y=h-pad-((Number(v)-min)/(max-min))*(h-pad*2);if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);});
    ctx.stroke();
    ctx.fillStyle="#8B949E";ctx.font="12px Arial";
    labels.forEach((l,i)=>{if(i%2===0)ctx.fillText(String(l).slice(0,3), pad+i*step-8, h-10)});
  }
})();
