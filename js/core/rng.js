// Seeded random numbers (mulberry32) and seed helpers.
// ================= RNG =================
let rs=1;
function seedFrom(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19;}return (h>>>0)||1;}
function rng(){rs=rs+0x6D2B79F5|0;let t=Math.imul(rs^rs>>>15,1|rs);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;}
const R={
  int:(a,b)=>a+Math.floor(rng()*(b-a+1)),
  ch:p=>rng()<p,
  pick:a=>a[Math.floor(rng()*a.length)],
  wpick(arr,wf){let t=0;for(const x of arr)t+=wf(x);let r=rng()*t;for(const x of arr){r-=wf(x);if(r<0)return x;}return arr[arr.length-1];},
  shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
};
