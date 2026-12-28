def st(title,font,css,body,W,H,js='class Component extends DCLogic {\nrenderVals() { return {}; }\n}\n'):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?{font}&display=swap">
<style>
body{{margin:0}}
{css}
a{{color:#1f3fbf}}a:hover{{color:#152c8a}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
{js}</script>
</body>
</html>
'''
w('LookBook.dc.html',page('The logbook',PHONE,'weeks',0,390,844))
# B: bumper plates on a bar, seen face on; each plate fills as the day is written
def plate(c,fg,name,val,sub,btn,x,y,r):
    return f'<div style="position:absolute;left:{x}px;top:{y}px;width:{2*r}px;height:{2*r}px;border-radius:50%;background:{c};color:{fg};box-shadow:inset 0 0 0 9px rgba(0,0,0,.16),inset 0 0 0 12px rgba(255,255,255,.28);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1px"><span style="font-size:17px;font-weight:600">{name}</span><b style="font-size:{int(r*.36)}px;line-height:1.05">{val}</b><span style="font-size:14px">{sub}</span><button style="margin-top:6px;min-height:44px;padding:6px 18px;border:0;border-radius:22px;background:#fff;color:#1d1d1b;font:700 16px Barlow,sans-serif">{btn}</button></div>'
B='<div style="width:390px;height:844px;box-sizing:border-box;position:relative;overflow:hidden;background:#f1e7d6;color:#1d1d1b;font:500 16px/1.35 Barlow,sans-serif"><div style="display:flex;align-items:center;gap:10px;padding:20px 18px 0"><svg aria-hidden="true" width="46" height="46" viewBox="0 0 46 46"><circle cx="23" cy="23" r="22" fill="#c22a20"></circle><circle cx="23" cy="23" r="16" fill="none" stroke="#fff" stroke-width="2"></circle><path d="M16 15v16M21 15v16M26 15v16M31 15v16M13 29l21-12" stroke="#fff" stroke-width="2.6" stroke-linecap="round"></path></svg><b style="font:700 32px Barlow Condensed,sans-serif">Tally</b></div><h1 style="font:700 38px/1 Barlow Condensed,sans-serif;margin:12px 18px 0">Load up Monday</h1><div style="position:absolute;left:186px;top:170px;width:18px;height:560px;background:#8b8e8c"></div>'+plate('#c22a20','#fff','Food','1,240','kcal left','Add food',93,158,112)+plate('#1d4fa8','#fff','Workout','0 of 9','sets, push day','Start',103,390,100)+plate('#f0b90b','#1d1d1b','Weight','72.4','kg last time','Write',113,598,88)+'<nav style="position:absolute;left:0;right:0;bottom:0;background:#1d1d1b;display:grid;grid-template-columns:repeat(4,1fr);height:66px">'+''.join(f'<button style="border:0;background:none;color:{c};font:700 16px Barlow,sans-serif">{n}</button>' for n,c in [('Today','#f0b90b'),('Train','#fff'),('Progress','#fff'),('More','#fff')])+'</nav></div>'
w('LookPlates.dc.html',st('The weight plates','family=Barlow:wght@500;600;700&family=Barlow+Condensed:wght@700','',B,390,844))
def bl(a,v,bold=0): return f'<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 0;font-weight:{700 if bold else 400}"><span>{a}</span><span>{v}</span></div>'
dash='<div style="border-top:2px dashed #6a665c;margin:8px 0"></div>'
btn=lambda t:f'<button style="width:100%;min-height:44px;margin:4px 0;border:2px solid #1b1b19;background:none;font:700 16px Courier Prime,monospace;color:#1b1b19">{t}</button>'
zig='M0 0'+''.join(f'L{i*17+8.5:.1f} 10L{(i+1)*17} 0' for i in range(20))+'Z'
C='<div style="width:390px;height:844px;box-sizing:border-box;position:relative;overflow:hidden;background:#e9a13b;color:#1b1b19;font:400 17px/1.35 Courier Prime,monospace"><div style="margin:20px 25px 0;background:#fffaf0;padding:20px 20px 12px"><div style="display:flex;align-items:center;justify-content:center;gap:10px"><svg aria-hidden="true" width="46" height="46" viewBox="0 0 46 46"><rect width="46" height="46" rx="10" fill="#e9a13b"></rect><path d="M11 6h24v32l-4-3-4 3-4-3-4 3-4-3-4 3z" fill="#fffaf0"></path><path d="M17 13v13M21 13v13M25 13v13M29 13v13M14 25l18-10" stroke="#1b1b19" stroke-width="2.4" stroke-linecap="round"></path></svg><h1 style="font:700 34px Courier Prime,monospace;margin:0">Tally</h1></div><p style="text-align:center;margin:2px 0 0">Monday 9 November</p>'+dash+bl('Breakfast','340')+bl('Lunch','520')+btn('+ Add food')+dash+bl('Eaten','860')+bl('For today','2,100')+'<div style="display:flex;justify-content:space-between;align-items:baseline;font-weight:700;font-size:34px;padding:8px 0"><span>Left</span><span>1,240</span></div>'+bl('Protein','62 of 120 g')+dash+bl('Push day','0 of 9 sets',1)+btn('Start workout')+dash+bl('Weight','not yet',1)+btn('Write weight')+f'</div><svg aria-hidden="true" width="340" height="11" style="display:block;margin:0 25px"><path d="{zig}" fill="#fffaf0"></path></svg><nav style="position:absolute;left:0;right:0;bottom:0;background:#1b1b19;display:grid;grid-template-columns:repeat(4,1fr);height:66px">'+''.join(f'<button style="border:0;background:none;color:{c};font:700 16px Courier Prime,monospace">{n}</button>' for n,c in [('Today','#ffc266'),('Train','#fff'),('Progress','#fff'),('More','#fff')])+'</nav></div>'
w('LookBill.dc.html',st('The bill','family=Courier+Prime:wght@400;700','',C,390,844))
G=[('Body page',[('Weight, calories, protein, + and ≈ buttons, fasting day','Today, one line each'),('Going back to another day','Today, the row of days, or Older days'),('Height, age, male or female, activity, protein aim','More, About me'),('Nine body measurements and body fat','Progress, Body size and fat. Also a link under Weight'),('Bodyweight and weight trend','Progress, first thing on the page'),('Nutrition, last 7 days','Progress, inside Calories to eat'),('Adaptive Calorie Target','Progress, Calories to eat'),('Body size trend','Progress, Body size and fat')]),
('Workout page',[('Sets, + set, remove, add movement, save','Train. A tick saves the set'),('Rest timer and its lengths, beep','Train, always at the bottom'),('Session picker, routines on the day','Train, Use a routine'),('Copy this day','Train, My week'),('Plate calculator','Train, Plate calculator'),('Mobility and cardio','Train, Stretches and Cardio. Also lines on Today if picked'),('Routines, supersets, lighter weeks, travel','Train, Routines'),('Workout collection','Train, My exercises'),('Lift progression, strength trend','Progress, Strength'),('Mobility and cardio trends','Progress, Stretch and cardio charts')]),
('Guide and My Gym',[('Sets per muscle, aim, mute','Progress, Sets for each muscle'),('Recommended, browse by muscle','Train, Add an exercise'),('Stretched this week','Progress, Stretch and cardio charts'),('Cardio library','Train, Cardio'),('My Gym and your own equipment','More, My gym')]),
('History, Settings and the top of every page',[('The week’s seven boxes','Train, My week. Today shows which days are written'),('This Week and “the one thing”','Today, How it is going'),('History','Progress, All days'),('Backup, export, import, copy for your AI','More, Backup and moving phone'),('New: choosing what you write down','The first page, then More, What I write down'),('Text size, fonts, colours','More, Text size and colours'),('Tour, welcome letter, about, where numbers come from','More, How to use Tally. No longer opens by itself'),('Install, version, update log','More, Install and updates'),('Donation links','More, Support Tally'),('Reminders to back up, install or update','One short line on Today, only when due'),('Pop-up about an odd day','Unchanged')])]
MAPH=1310
T="font:700 {}px/1.15 'Zilla Slab',Georgia,serif;margin:0"
Mp='<div style="background:#fbf4e3;color:#26312c;font:400 16px/1.4 \'Atkinson Hyperlegible\',sans-serif;padding:44px 48px 56px;box-sizing:border-box;min-height:1310px"><h1 style="'+T.format(40)+'">Nothing is removed. Six pages become four places.</h1><p style="margin:10px 0 28px;font-size:18px">Left: what it is called in Tally now. Right, in bold: where it goes.</p><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr));gap:36px 48px">'
for g,r in G:
    Mp+=f'<section><h2 style="{T.format(24)};padding-bottom:8px;border-bottom:3px solid #1b4d3c">{g}</h2>'+''.join(f'<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;padding:9px 0;border-bottom:1px solid #b9c6d6"><span>{a}</span><b>{c}</b></div>' for a,c in r)+'</section>'
Mp+='</div></div>'
w('Map.dc.html',st('Where everything went','family=Atkinson+Hyperlegible:wght@400;700&family=Zilla+Slab:wght@700','',Mp,1360,MAPH))
