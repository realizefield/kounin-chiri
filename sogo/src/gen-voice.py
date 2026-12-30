"""声を作る（VOICEVOX:四国めたん）
  python3 gen-voice.py check   読みをしらべる（用語の読みとちがう所を出す）
  python3 gen-voice.py make [i/n]    mp3 を ../voice/ に作り、中学地理の声をコピーする
VOICEVOX エンジンを 127.0.0.1:50021 で動かしておくこと。"""
import json,re,sys,os,subprocess,urllib.request,urllib.parse,shutil
from concurrent.futures import ThreadPoolExecutor as P
H=os.path.dirname(os.path.abspath(__file__));V=json.load(open(H+"/voice.json"))
CHU=os.environ.get("CHU","/home/user/realizefield/gamba_chugaku_seito/chugaku_chiri")
U="http://127.0.0.1:"+os.environ.get("VVPORT","50021");op=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def post(p,q,body=None,m="POST"):
    r=urllib.request.Request(U+p+"?"+urllib.parse.urlencode(q),data=(json.dumps(body).encode() if body is not None else b""),headers={"Content-Type":"application/json"},method=m)
    return op.open(r,timeout=120).read()
YOMI=[l.rstrip("\n").split("\t") for l in open(H+"/yomi.txt") if l.strip() and l[0]!="#"]
def say(t):
    t=re.sub(r"\[\[(.+?)\]\]|\(\((.+?)\)\)",lambda m:(m[1] or m[2]).split("=")[0],t)
    for a,b in YOMI:t=t.replace(a,b)
    t=re.sub(r"\{([^:{}]+):([^{}]+)\}",r"\2",t).replace("**","")
    t=re.sub(r"(\d+)〜(\d+)",r"\1から\2",t)
    for a,b in {"→":"、","↔":"と","＝":"は、","×":"かける","℃":"度","％":"パーセント","km²":"平方キロメートル","mm":"ミリメートル","cm":"センチメートル","km":"キロメートル","kg":"キログラム","ha":"ヘクタール","−":"マイナス"," ― ":"、","―":"、","／":"、"}.items():t=t.replace(a,b)
    t=re.sub(r"(?<=\d)m(?![a-zA-Z])","メートル",t)
    return re.sub(r"\s+"," ",re.sub(r"[「」『』（）()【】]"," ",t)).strip()
VW=dict(zip("アイウエオ","aiueo"))
def norm(s):
    s="".join(chr(ord(c)+96) if "ぁ"<=c<="ゖ" else c for c in s);s=re.sub(r"[^ァ-ヴー]","",s).replace("ヅ","ズ").replace("ヂ","ジ").replace("ヲ","オ")
    rows={"ア":"アカサタナハマヤラワガザダバパャァ","イ":"イキシチニヒミリギジビピィ","ウ":"ウクスツヌフムユルグズブプュヴゥ","エ":"エケセテネヘメレゲゼデベペェ","オ":"オコソトノホモヨロゴゾドボポョォ"}
    v={c:k for k,x in rows.items() for c in x};o=""
    for c in s:
        if c=="ー":c=v.get(o[-1:],"") 
        elif c=="ウ" and v.get(o[-1:])=="オ":c="オ"
        elif c=="イ" and v.get(o[-1:])=="エ":c="エ"
        o+=c
    return o
def query(n):
    q=json.loads(post("/audio_query",{"text":say(V["make"][n]),"speaker":2}));return q
if __name__=="__main__":
    for l in open(CHU+"/ugoku/tools/dict.txt").read().splitlines()+open(H+"/dict.txt").read().splitlines():
        a=re.split(r"\s+",l.strip())
        if len(a)<2 or a[0][:1]=="#":continue
        try:post("/user_dict_word",{"surface":a[0],"pronunciation":a[1],"accent_type":a[2] if len(a)>2 else 0,"priority":9})
        except Exception as e:print("dict",a,e.read()[:100] if hasattr(e,"read") else e)
    if sys.argv[1]=="check":
        with P(4) as ex:Q=dict(zip(V["make"],ex.map(query,V["make"])))
        out={}
        for n,q in Q.items():
            k=norm(q["kana"]);t=V["make"][n]
            for m in re.finditer(r"\[\[(.+?)\]\]|\(\((.+?)\)\)",t):
                a=re.sub(r"\{([^:]+):[^}]+\}",r"\1",(m[1] or m[2]).split("=")[0]);r=V["read"].get(a)
                if r and norm(r) not in k:out.setdefault(a+"："+r,q["kana"])
        for a,b in out.items():print(a,"｜",re.sub("[_'/]","",b))
        json.dump({say(V["make"][n]):re.sub("[_'/]","",q["kana"]) for n,q in Q.items()},open("/tmp/kana.json","w"),ensure_ascii=False,indent=0)
    else:
        O=H+"/../voice/";os.makedirs(O,exist_ok=True);al=set(V["all"])
        for f in os.listdir(O):
            if f[:-4] not in al and ".tmp" not in f:os.remove(O+f)
        def one(n):
            if os.path.exists(O+n+".mp3"):return
            q=query(n);q.update(speedScale=1.0,prePhonemeLength=.08,postPhonemeLength=.15,volumeScale=1.1,outputSamplingRate=24000,outputStereo=False)
            w=post("/synthesis",{"speaker":2},q)
            subprocess.run(["ffmpeg","-y","-loglevel","error","-i","-","-ac","1","-b:a","48k",O+n+".tmp.mp3"],input=w,check=True);os.replace(O+n+".tmp.mp3",O+n+".mp3")
        for n in al:
            if n not in V["make"] and not os.path.exists(O+n+".mp3"):shutil.copy(CHU+"/voice/"+n+".mp3",O+n+".mp3")
        i,n=map(int,(sys.argv[2] if len(sys.argv)>2 else "0/1").split("/"))
        with P(2) as ex:list(ex.map(one,list(V["make"])[i::n]))
        print(len(os.listdir(O)),len(al))
