import * as T from './vendor/three.js';
// A repeating swatch of crossed yarn loops supplies both colour and relief.
export function knitSwatch(xRepeat=6,yRepeat=5) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 128;
  const ctx = tile.getContext('2d');
  ctx.fillStyle = '#b7b7b7';
  ctx.fillRect(0,0,128,128);
  for (let row=-1; row<5; row++) for (let col=-1; col<5; col++) {
    const x=col*32, y=row*32;
    for (const sign of [-1,1]) {
      for (const [width,shade,offset] of [[13,'#989898',1],[10,'#dedede',0],[4,'#f9f9f9',-1]]) {
        ctx.beginPath();ctx.lineWidth=width;ctx.lineCap='round';ctx.strokeStyle=shade;
        ctx.moveTo(x+sign*10+offset,y-7);
        ctx.bezierCurveTo(x+sign*17+offset,y+5,x+sign*7+offset,y+18,x+offset,y+25);
        ctx.stroke();
      }
    }
  }
  const texture = new T.CanvasTexture(tile);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(xRepeat,yRepeat);
  texture.colorSpace = T.SRGBColorSpace;
  return texture;
}
