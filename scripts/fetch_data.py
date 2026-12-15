#!/usr/bin/env python3
"""Actualiza data.json con fuentes gratuitas sin claves.
Precios: Yahoo Finance chart API (futuros GC/MGC/NQ/ES e índices IBEX/DAX).
Calendario: faireconomy/ForexFactory JSON semanal.
Se ejecuta en GitHub Actions; el navegador solo lee data.json del mismo origen.
"""
import json, urllib.request, urllib.parse, datetime, pathlib

ASSETS=[
 ("MGC1!","Oro micro","MGC=F","USD","Futuro COMEX"),
 ("GC1!","Oro","GC=F","USD","Futuro COMEX"),
 ("NQ1!","Mini Nasdaq 100","NQ=F","USD","Futuro CME e-mini"),
 ("ES1!","Mini S&P 500","ES=F","USD","Futuro CME e-mini"),
 ("SPAIN35","Spain 35","^IBEX","EUR","Índice IBEX 35 (referencia; futuro sin feed gratuito)"),
 ("DAX40","DAX 40","^GDAXI","EUR","Índice DAX (referencia; futuro sin feed gratuito)"),
]
def get(url):
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 JAYU-Dashboard"})
    with urllib.request.urlopen(req,timeout=25) as r:
        return json.loads(r.read().decode("utf-8","replace"))
def quote(sym,name,yahoo,cur,note):
    url="https://query1.finance.yahoo.com/v8/finance/chart/"+urllib.parse.quote(yahoo,safe="")+"?interval=5m&range=1d&includePrePost=true"
    d=get(url)["chart"]["result"][0]; m=d["meta"]
    closes=[c for c in d.get("indicators",{}).get("quote",[{}])[0].get("close",[]) if c]
    price=m.get("regularMarketPrice") or (closes[-1] if closes else None)
    prev=m.get("chartPreviousClose") or m.get("previousClose")
    pct=((price-prev)/prev*100) if price and prev else None
    return {"symbol":sym,"name":name,"sourceSymbol":yahoo,"currency":cur,"note":note,
      "price":price,"previousClose":prev,"changePct":pct,
      "dayHigh":m.get("regularMarketDayHigh"),"dayLow":m.get("regularMarketDayLow"),
      "spark":closes[-60:],"marketTime":m.get("regularMarketTime")}
def sensitivity(country,title):
    t=title.lower()
    if country=="USD": base={"MGC1!":95,"GC1!":95,"NQ1!":92,"ES1!":88,"SPAIN35":55,"DAX40":62}
    elif country=="EUR": base={"MGC1!":45,"GC1!":45,"NQ1!":50,"ES1!":48,"SPAIN35":90,"DAX40":94}
    elif country=="GBP": base={"MGC1!":55,"GC1!":55,"NQ1!":48,"ES1!":45,"SPAIN35":62,"DAX40":68}
    elif country=="JPY": base={"MGC1!":70,"GC1!":70,"NQ1!":65,"ES1!":60,"SPAIN35":42,"DAX40":48}
    else: base={"MGC1!":50,"GC1!":50,"NQ1!":45,"ES1!":42,"SPAIN35":40,"DAX40":42}
    if any(k in t for k in ["cpi","ppi","inflation","interest rate","fomc","ecb","boe","boj","employment","unemployment","non-farm","payroll"]):
        base={k:min(99,v+5) for k,v in base.items()}
    return sorted(({"symbol":k,"score":v} for k,v in base.items()),key=lambda x:-x["score"])
def main():
    assets=[]; errors=[]
    for a in ASSETS:
        try: assets.append(quote(*a))
        except Exception as e: errors.append(f"{a[0]}: {e}")
    events=[]
    try:
        raw=get("https://nfs.faireconomy.media/ff_calendar_thisweek.json")
        for e in raw:
            if e.get("impact") not in ("High","Medium"): continue
            if e.get("country") not in ("USD","EUR","GBP","JPY","CHF","CAD","AUD","NZD","CNY"): continue
            events.append({"title":e.get("title"),"country":e.get("country"),"date":e.get("date"),
              "impact":e.get("impact"),"forecast":e.get("forecast"),"previous":e.get("previous"),
              "actual":e.get("actual",""),"sensitivity":sensitivity(e.get("country"),e.get("title",""))})
    except Exception as e: errors.append(f"calendario: {e}")
    events.sort(key=lambda x:x["date"])
    out={"updatedAt":datetime.datetime.now(datetime.timezone.utc).isoformat(),
      "assets":assets,"events":events,"errors":errors,
      "sources":["Yahoo Finance chart API (sin clave)","faireconomy/ForexFactory calendario semanal (sin clave)"]}
    pathlib.Path(__file__).resolve().parent.parent.joinpath("data.json").write_text(json.dumps(out,ensure_ascii=False,indent=1),encoding="utf-8")
    print(f"assets={len(assets)} events={len(events)} errors={errors}")
if __name__=="__main__": main()
