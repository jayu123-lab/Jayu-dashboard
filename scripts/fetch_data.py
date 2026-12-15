#!/usr/bin/env python3
"""Actualiza data.json con fuentes gratuitas sin claves.
Precios: Yahoo Finance chart API (futuros, índices, cripto, forex, metales).
Miedo/codicia: alternative.me Fear & Greed Index (cripto), sin clave.
Calendario: faireconomy/ForexFactory JSON semanal.
Se ejecuta en GitHub Actions; el navegador solo lee data.json del mismo origen.
El catálogo completo va en data.json para que Ivan elija activos en la app
sin tocar código (la selección se guarda en su dispositivo).
"""
import json, urllib.request, urllib.parse, datetime, pathlib, concurrent.futures

# (símbolo JAYU, nombre, símbolo Yahoo, divisa, nota, categoría, por defecto)
CATALOG = [
 ("MGC1!","Oro micro","MGC=F","USD","Futuro COMEX","metales",True),
 ("GC1!","Oro","GC=F","USD","Futuro COMEX","metales",True),
 ("XAUUSD","Oro spot (ref. futuro GC)","GC=F","USD","Referencia futuro GC; spot sin feed gratuito","metales",True),
 ("XAGUSD","Plata spot (ref. futuro SI)","SI=F","USD","Referencia futuro SI; spot sin feed gratuito","metales",True),
 ("SI1!","Plata futuro","SI=F","USD","Futuro COMEX","metales",False),
 ("PL1!","Platino futuro","PL=F","USD","Futuro NYMEX","metales",False),
 ("PA1!","Paladio futuro","PA=F","USD","Futuro NYMEX","metales",False),
 ("HG1!","Cobre futuro","HG=F","USD","Futuro COMEX","metales",False),
 ("NQ1!","Mini Nasdaq 100","NQ=F","USD","Futuro CME e-mini","indices",True),
 ("ES1!","Mini S&P 500","ES=F","USD","Futuro CME e-mini","indices",True),
 ("NASDAQ100","Nasdaq 100 índice","^NDX","USD","Índice Nasdaq-100","indices",True),
 ("SPX500","S&P 500 índice","^GSPC","USD","Índice S&P 500","indices",False),
 ("US30","Dow Jones índice","^DJI","USD","Índice Dow Jones","indices",False),
 ("YM1!","Mini Dow futuro","YM=F","USD","Futuro CME e-mini","indices",False),
 ("RTY1!","Mini Russell 2000","RTY=F","USD","Futuro CME e-mini","indices",False),
 ("SPAIN35","Spain 35","^IBEX","EUR","Índice IBEX 35 (referencia; futuro sin feed gratuito)","indices",True),
 ("DAX40","DAX 40","^GDAXI","EUR","Índice DAX (referencia; futuro sin feed gratuito)","indices",True),
 ("EUROSTOXX50","Euro Stoxx 50","^STOXX50E","EUR","Índice Euro Stoxx 50","indices",False),
 ("CAC40","CAC 40","^FCHI","EUR","Índice CAC 40","indices",False),
 ("UK100","FTSE 100","^FTSE","GBP","Índice FTSE 100","indices",False),
 ("JP225","Nikkei 225","^N225","JPY","Índice Nikkei 225","indices",False),
 ("BTCUSD","Bitcoin","BTC-USD","USD","Cripto BTC/USD","cripto",True),
 ("ETHUSD","Ethereum","ETH-USD","USD","Cripto ETH/USD","cripto",False),
 ("XRPUSD","XRP","XRP-USD","USD","Cripto XRP/USD","cripto",True),
 ("SOLUSD","Solana","SOL-USD","USD","Cripto SOL/USD","cripto",True),
 ("BNBUSD","BNB","BNB-USD","USD","Cripto BNB/USD","cripto",False),
 ("DOGEUSD","Dogecoin","DOGE-USD","USD","Cripto DOGE/USD","cripto",False),
 ("ADAUSD","Cardano","ADA-USD","USD","Cripto ADA/USD","cripto",False),
 ("LTCUSD","Litecoin","LTC-USD","USD","Cripto LTC/USD","cripto",False),
 ("LINKUSD","Chainlink","LINK-USD","USD","Cripto LINK/USD","cripto",False),
 ("EURUSD","Euro / dólar","EURUSD=X","USD","Forex EUR/USD","forex",True),
 ("GBPUSD","Libra / dólar","GBPUSD=X","USD","Forex GBP/USD","forex",False),
 ("USDJPY","Dólar / yen","USDJPY=X","JPY","Forex USD/JPY","forex",False),
 ("EURGBP","Euro / libra","EURGBP=X","GBP","Forex EUR/GBP","forex",False),
 ("AUDUSD","Australiano / dólar","AUDUSD=X","USD","Forex AUD/USD","forex",False),
 ("USDCAD","Dólar / canadiense","USDCAD=X","CAD","Forex USD/CAD","forex",False),
 ("USDCHF","Dólar / franco suizo","USDCHF=X","CHF","Forex USD/CHF","forex",False),
 ("DXY","Índice dólar","DX-Y.NYB","USD","Índice dólar DXY","forex",True),
 ("VIX","VIX volatilidad","^VIX","USD","Índice VIX","otros",False),
 ("US10Y","Bono EE. UU. 10 años","^TNX","%","Rendimiento 10 años (%)","otros",False),
 ("CL1!","Petróleo WTI futuro","CL=F","USD","Futuro NYMEX","otros",False),
 ("BRENT","Petróleo Brent futuro","BZ=F","USD","Futuro ICE","otros",False),
 ("NG1!","Gas natural futuro","NG=F","USD","Futuro NYMEX","otros",False),
 ("ZN1!","Nota EE. UU. 10 años futuro","ZN=F","USD","Futuro CBOT","otros",False),
]

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 JAYU-Dashboard"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return json.loads(r.read().decode("utf-8", "replace"))

def quote(entry):
    sym, name, yahoo, cur, note, cat, default = entry
    url = ("https://query1.finance.yahoo.com/v8/finance/chart/"
           + urllib.parse.quote(yahoo, safe="")
           + "?interval=5m&range=1d&includePrePost=true")
    d = get(url)["chart"]["result"][0]; m = d["meta"]
    closes = [c for c in d.get("indicators", {}).get("quote", [{}])[0].get("close", []) if c]
    price = m.get("regularMarketPrice") or (closes[-1] if closes else None)
    prev = m.get("chartPreviousClose") or m.get("previousClose")
    pct = ((price - prev) / prev * 100) if price and prev else None
    return {"symbol": sym, "name": name, "sourceSymbol": yahoo, "currency": cur,
            "note": note, "category": cat, "default": default,
            "price": price, "previousClose": prev, "changePct": pct,
            "dayHigh": m.get("regularMarketDayHigh"), "dayLow": m.get("regularMarketDayLow"),
            "spark": closes[-60:], "marketTime": m.get("regularMarketTime")}

def fear_greed():
    """alternative.me Fear & Greed (cripto). Sin inventar: si falla, None."""
    d = get("https://api.alternative.me/fng/?limit=1")["data"][0]
    labels = {"Extreme Fear": "Miedo extremo", "Fear": "Miedo", "Neutral": "Neutral",
              "Greed": "Codicia", "Extreme Greed": "Codicia extrema"}
    return {"value": int(d["value"]), "label": labels.get(d["value_classification"], d["value_classification"]),
            "labelEn": d["value_classification"], "timestamp": int(d["timestamp"]),
            "source": "alternative.me Fear & Greed Index (cripto)"}

# Sensibilidad orientativa por categoría y país de la noticia (lectura de mesa, no dato oficial)
SENS = {
 "USD": {"metales": 95, "indices": 88, "cripto": 85, "forex": 90, "otros": 70},
 "EUR": {"metales": 45, "indices": 70, "cripto": 50, "forex": 85, "otros": 45},
 "GBP": {"metales": 55, "indices": 55, "cripto": 48, "forex": 85, "otros": 48},
 "JPY": {"metales": 70, "indices": 62, "cripto": 60, "forex": 88, "otros": 55},
 "CHF": {"metales": 60, "indices": 45, "cripto": 45, "forex": 80, "otros": 45},
 "CAD": {"metales": 50, "indices": 45, "cripto": 42, "forex": 78, "otros": 65},
 "AUD": {"metales": 55, "indices": 45, "cripto": 45, "forex": 78, "otros": 50},
 "NZD": {"metales": 48, "indices": 40, "cripto": 40, "forex": 75, "otros": 42},
 "CNY": {"metales": 65, "indices": 60, "cripto": 55, "forex": 60, "otros": 62},
}
# Ajustes finos para símbolos clave
SENS_SYM = {
 "USD": {"SPAIN35": 55, "DAX40": 62, "EURUSD": 95, "DXY": 97, "NQ1!": 92, "NASDAQ100": 92, "BTCUSD": 90},
 "EUR": {"SPAIN35": 90, "DAX40": 94, "EURUSD": 95, "EUROSTOXX50": 92, "CAC40": 90},
 "GBP": {"UK100": 92, "GBPUSD": 95, "EURGBP": 90},
 "JPY": {"USDJPY": 96, "JP225": 90},
}
def sensitivity(country, title):
    t = (title or "").lower()
    base = SENS.get(country, {"metales": 50, "indices": 45, "cripto": 45, "forex": 60, "otros": 45})
    fine = SENS_SYM.get(country, {})
    hot = any(k in t for k in ["cpi", "ppi", "inflation", "interest rate", "fomc", "ecb", "boe", "boj",
                               "employment", "unemployment", "non-farm", "payroll"])
    out = []
    for sym, name, yahoo, cur, note, cat, default in CATALOG:
        score = fine.get(sym, base.get(cat, 45))
        if hot: score = min(99, score + 5)
        out.append({"symbol": sym, "score": score})
    return sorted(out, key=lambda x: -x["score"])

def main():
    assets = []; errors = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(quote, e): e[0] for e in CATALOG}
        got = {}
        for f in concurrent.futures.as_completed(futs):
            try: got[futs[f]] = f.result()
            except Exception as e: errors.append(f"{futs[f]}: {e}")
    assets = [got[e[0]] for e in CATALOG if e[0] in got]
    fg = None
    try: fg = fear_greed()
    except Exception as e: errors.append(f"miedo/codicia: {e}")
    events = []
    try:
        raw = get("https://nfs.faireconomy.media/ff_calendar_thisweek.json")
        for e in raw:
            if e.get("impact") not in ("High", "Medium"): continue
            if e.get("country") not in ("USD", "EUR", "GBP", "JPY", "CHF", "CAD", "AUD", "NZD", "CNY"): continue
            events.append({"title": e.get("title"), "country": e.get("country"), "date": e.get("date"),
                           "impact": e.get("impact"), "forecast": e.get("forecast"), "previous": e.get("previous"),
                           "actual": e.get("actual", ""), "sensitivity": sensitivity(e.get("country"), e.get("title", ""))})
    except Exception as e: errors.append(f"calendario: {e}")
    events.sort(key=lambda x: x["date"])
    out = {"updatedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
           "assets": assets, "events": events, "fearGreed": fg, "errors": errors,
           "catalog": [{"symbol": e[0], "name": e[1], "category": e[5], "default": e[6]} for e in CATALOG],
           "sources": ["Yahoo Finance chart API (sin clave)",
                       "alternative.me Fear & Greed Index cripto (sin clave)",
                       "faireconomy/ForexFactory calendario semanal (sin clave)"]}
    pathlib.Path(__file__).resolve().parent.parent.joinpath("data.json").write_text(
        json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"assets={len(assets)}/{len(CATALOG)} events={len(events)} fearGreed={fg} errors={errors}")

if __name__ == "__main__": main()
