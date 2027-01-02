import moderngl as mg,numpy as np,sys,time,subprocess as sp,os,json
ctx=mg.create_standalone_context(backend='egl')
W,H,start,n,rate=map(int,sys.argv[1:])
proc=sp.Popen(['node','cinema.js',*sys.argv[1:]],stdout=sp.PIPE)
get=lambda:json.loads(proc.stdout.readline())
info=get()
def program(v,f):
 v='#version 330\nuniform mat4 projectionMatrix,viewMatrix;in vec3 position,normal,instanceColor;in mat4 instanceMatrix;in vec2 uv;\n'+v.replace('attribute ','in ').replace('varying ','out ')
 f='#version 330\nout vec4 result;\n'+f.replace('gl_FragColor','result').replace('varying ','in ').replace('texture2D(','texture(')
 return ctx.program(vertex_shader=v,fragment_shader=f)
p,shadow,water,post=[program(*i)for i in info['shaders']]
tex=ctx.texture((W,H),4)
depth=ctx.depth_texture((W,H))
sun=ctx.depth_texture((info['shadowSize'],)*2)
for t in [depth,sun]:
 t.compare_func='';t.filter=(mg.NEAREST,mg.NEAREST);t.repeat_x=False;t.repeat_y=False
color=ctx.texture((W,H),4)
screen=ctx.framebuffer([color])
frame=ctx.framebuffer([tex],depth)
smap=ctx.framebuffer([],sun)
def geom(data):
 pos,norm,uv,idx=data
 return ctx.buffer(np.array(pos,'f')),ctx.buffer(np.array(norm,'f')),ctx.buffer(np.array(uv,'f')),ctx.buffer(np.array(idx,'i'))
objects=[]
for g,colors,count in info['geo']:
 pos,norm,uv,idx=geom(g)
 col=ctx.buffer(np.array(colors,'f'))
 mat=ctx.buffer(reserve=count*64,dynamic=True)
 common=[(pos,'3f','position'),(mat,'16f/i','instanceMatrix')]
 obj=ctx.vertex_array(p,[*common,(norm,'3f','normal'),(col,'3f/i','instanceColor')],idx)
 shad=ctx.vertex_array(shadow,common,idx)
 objects.append((mat,obj,shad,count))
pos,norm,uv,idx=geom(info['sea']);shift=ctx.buffer(np.array(info['shifts'],'f'))
waves=ctx.vertex_array(water,[(pos,'3f','position'),(norm,'3f','normal'),(uv,'2f','uv'),(shift,'3f/i','shift')],idx)
quad=ctx.vertex_array(post,[(ctx.buffer(np.array([-1,-1,0,0,0,1,-1,0,1,0,-1,1,0,0,1,1,1,0,1,1],'f')),'3f 2f','position','uv')])
def setvals(pg,u):
 for k,v in u.items():
  if k in pg:pg[k].value=tuple(v) if isinstance(v,list)else v
first=time.time()
out=os.environ.get('OUTPUT','render.mp4')
pipe=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',f'{W}x{H}','-framerate',str(rate),'-i','-','-vf','vflip,scale=1920:1080:flags=lanczos:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','veryfast','-crf','15','-threads','3','-filter_threads','1','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',out],stdin=sp.PIPE)

for i in range(start,start+n):
 st=time.time();u=get()
 for mat,obj,shad,count in objects:mat.write(proc.stdout.read(count*64))
 smap.use();smap.clear();ctx.enable(mg.DEPTH_TEST|mg.CULL_FACE)
 setvals(shadow,dict(projectionMatrix=u['sunProjection'],viewMatrix=u['sunView']))
 for mat,obj,shad,count in objects:shad.render(instances=count)
 frame.use();frame.clear();sun.use(0);u.update(sm=0,frame=1,depth=2)
 setvals(p,u);setvals(water,u)
 for mat,obj,shad,count in objects:obj.render(instances=count)
 if not u['studio']:waves.render(instances=len(info['shifts'])//3)
 screen.use();tex.use(1);depth.use(2);setvals(post,u);ctx.disable(mg.DEPTH_TEST)
 quad.render(mg.TRIANGLE_STRIP)
 pixels=screen.read(components=4)
 pipe.stdin.write(pixels)
 print(i,'%.3f avg %.3f'%(time.time()-st,(time.time()-first)/(i-start+1)),flush=True)

pipe.stdin.close();assert pipe.wait()==0
