#!/bin/sh
# Clean SDR conversion of the iPhone HLG original: BT.2020 -> BT.709 colour, a gentle highlight
# roll-off (no clipping), light denoise and sharpen. No colour grade.
CLEAN="zscale=pin=bt2020:p=bt709:min=bt2020nc:m=bt709:tin=arib-std-b67:t=arib-std-b67:rin=tv:r=tv:dither=error_diffusion,format=yuv420p10le,curves=all='0/0 0.75/0.74 0.9/0.86 1/0.95',hqdn3d=1.2:1.2:2:2,cas=0.25,format=yuv420p,setparams=color_primaries=bt709:color_trc=bt709:colorspace=bt709"
ENC="-c:v libx264 -crf 15 -preset slow -tune film -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart"
