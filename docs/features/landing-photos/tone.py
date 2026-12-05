# tone.py SRC OUT y0frac xshift flip [target] [WxH] [HI] [PLACE]  -> webp in the bg-* treatment
# WxH defaults to 1600x900 (round 1). Round 2 uses 1600x1200 (desktop) and 800x1400 (phone, tall).
# HI (optional, default 200) is the white cap of the levels step; round 2 lowers it where text sits on the photo.
# PLACE (optional, round 3, "Y0:Y1:TOP"): instead of a plain crop, take source rows Y0..Y1 (fractions of the
#   height, full width), scale them to the output width and place them TOP px down, over a heavily blurred,
#   dimmed copy of the same band, with feathered top and bottom edges. Used to move a subject that sits at the
#   top of a portrait original into the lower half of the tall phone file. y0frac/xshift are ignored with PLACE.
#   Round 4: "Y0:Y1:TOP:X0:X1:FEATHER" also crops the band to columns X0..X1 (fractions of the width) before it
#   is scaled to the output width, and FEATHER (default 0.22) sets the smoothstep fraction of the band's top and
#   bottom edges, and a 7th field "edge" fills above and below the band with its own edge rows stretched,
#   blurred and dimmed with distance (default fill: a blurred, dimmed copy of the band); an 8th field TF
#   (optional) darkens the band's top edge to TF, easing back to full above and below, so a bright window over the heads stays under the text
#   contrast budget. Used to fit both
#   people of a landscape original into a phone file with no seam where the band meets the fill.
import sys
from PIL import Image, ImageOps, ImageEnhance, ImageStat
src,out,y0,x0,flip=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),sys.argv[5]=='1'
target=float(sys.argv[6]) if len(sys.argv)>6 else 82
HI=float(sys.argv[8]) if len(sys.argv)>8 else 200
OW,OH=(int(v) for v in (sys.argv[7] if len(sys.argv)>7 else '1600x900').split('x'))
im=Image.open(src).convert('RGB')
W,H=im.size
if len(sys.argv)>9:
    from PIL import ImageFilter
    pa=sys.argv[9].split(':'); a,b_,top=float(pa[0]),float(pa[1]),int(pa[2])
    xa,xb=(float(pa[3]),float(pa[4])) if len(pa)>4 else (0.0,1.0)
    FF=float(pa[5]) if len(pa)>5 else 0.22
    band=im.crop((int(W*xa),int(H*a),int(W*xb),int(H*b_)))
    bh=int(band.height*OW/band.width); sharp=band.resize((OW,bh),Image.LANCZOS)
    if len(pa)>6 and pa[6]=='edge':
        # fill = the band's own top and bottom rows stretched outward, blurred, dimming to 0.55 away from
        # the band, so the sharp band meets a fill of its own edge colour (no step at the feather)
        bg=Image.new('RGB',(OW,OH)); bg.paste(sharp,(0,top)); k=max(4,bh//40)
        if top>0: bg.paste(sharp.crop((0,0,OW,k)).resize((OW,top)),(0,0))
        if top+bh<OH: bg.paste(sharp.crop((0,bh-k,OW,bh)).resize((OW,OH-top-bh)),(0,top+bh))
        import numpy as np
        bg=np.asarray(bg.filter(ImageFilter.GaussianBlur(48)),dtype=float); D=OH*0.3
        d=np.array([max(top-r,r-(top+bh),0) for r in range(OH)],dtype=float)
        bg=Image.fromarray(np.uint8(bg*(0.55+0.45*np.clip(1-d/D,0,1))[:,None,None]))
    else:
        s_=max(OW/band.width,OH/band.height); bg=band.resize((int(band.width*s_)+1,int(band.height*s_)+1),Image.LANCZOS)
        bx=(bg.width-OW)//2; by=(bg.height-OH)//2
        bg=bg.crop((bx,by,bx+OW,by+OH)).filter(ImageFilter.GaussianBlur(48))
        bg=ImageEnhance.Brightness(bg).enhance(0.55)
    F=int(bh*FF)                                      # feather: smoothstep over FF (22%) of the band, top and bottom
    def sm(t): t=min(max(t,0),1); return t*t*(3-2*t)
    m=Image.new('L',(OW,bh)); m.putdata([int(255*sm(r/F)*sm((bh-1-r)/F)) for r in range(bh) for _ in range(OW)])
    bg.paste(sharp,(0,top),m); im=bg
    if len(pa)>7:
        # burn: darken the stretch at the band's top edge to TF (bright window over the heads), easing back
        # to full over 30% of the band below it and over 30% of the height above it; no row-to-row step
        import numpy as np
        TF=float(pa[7]); G=bh*0.3; D=OH*0.3
        k=np.array([TF+(1-TF)*sm((r-top)/G) if r>=top else TF+(1-TF)*sm((top-r)/D) for r in range(OH)])
        im=Image.fromarray(np.uint8(np.asarray(im,dtype=float)*k[:,None,None]))
else:
    ch=int(W*OH/OW); cw=W
    if ch>H: ch=H; cw=int(H*OW/OH)
    x=int((W-cw)*x0); y=int((H-ch)*y0)
    im=im.crop((x,y,x+cw,y+ch)).resize((OW,OH),Image.LANCZOS)
if flip: im=ImageOps.mirror(im)
im=ImageEnhance.Color(im).enhance(0.12)              # almost black-and-white
# levels: stretch to [0,255] then compress into [14,HI] (lifted blacks, capped whites)
im=ImageOps.autocontrast(im,cutoff=0.5)
# gamma toward target mean luminance
import math
for _ in range(6):
    L=ImageStat.Stat(im.convert('L')).mean[0]*((HI-14)/255)+14
    if abs(L-target)<2: break
    g=math.log((target-14)/(HI-14))/math.log(max(L-14,1)/(HI-14))
    im=im.point(lambda v:int(255*((v/255)**g)))
im=im.point(lambda v:int(14+v*(HI-14)/255))
r,g_,b=im.split()                                     # faint green cast (G/R≈1.07, B/R≈1.025)
r=r.point(lambda v:int(v*0.935)); b=b.point(lambda v:int(v*0.96))
im=Image.merge('RGB',(r,g_,b))
im.save(out,'WEBP',quality=62,method=6)
s=ImageStat.Stat(im); print(out.split('/')[-1],[round(v) for v in s.mean],round(ImageStat.Stat(im.convert('L')).mean[0]))
