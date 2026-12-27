"""Local aggregate report. Writes no game assets, identifiers or credentials."""
import argparse
import datetime as dt
import html
import json
from pathlib import Path
import re
import subprocess

LABELS = {
    "audience": "Aktif oyuncular|Günlük|7 gün|30 gün|Bağlılık %",
    "retention": "Geri dönüş|İlk açılış|Dönen|–|Oran %",
    "screen": "Ekranlar|Açılış|Aktif dk|Oyuncu|–",
    "hour": "Yerel saat|Oyuncu|Aktif dk|Oturum|–",
    "progress": "Bölüm akışı|Deneme|Başarı|Yenilgi|Ayrılma",
    "solves": "Çözümler|Başarı|Hata|İpucu|Medyan sn",
    "ads": "Reklam akışı|Gösterim isteği|Gösterildi|Ödül|Hata",
    "revenue": "Yerleşim geliri|Değer bildirimi|Oyuncu|Mikro birim|Gelir",
    "arpdau": "Günlük gelir|Aktif oyuncu|Bildirim|Mikro birim|ARPDAU",
    "sessions": "Aktif süre|Oturum|Oyuncu|Aktif dk|Ort. sn",
    "economy": "Ekonomi|İşlem|Giriş|Çıkış|Net",
    "arena": "Eşleşme|Arama|Oyuncu|–|Ort. ms",
    "duel": "Düello sonuçları|Oyuncu sonucu|Oyuncu|Hata|Ort. sn",
    "version": "Sürüm|Cihaz|Başlangıç|Başarı|Yenilgi",
    "loadout": "Yetenek ve kalıntı|Seçim|Oyuncu|–|–",
    "academy": "Dersler|Açılış|Onay|Oyuncu|–",
    "mode": "Mod ve süre|Başlangıç|Devam|Başarı|Ayrılma",
    "experiment": "Aralık ve para birimi|Bildirim|Gelir üreten cihaz|Mikro birim|Gelir",
    "technique": "Akademi|İpucu|Pratik|Doğru|Tekrar",
    "startup": "Başlangıç|Ölçüm|Oyuncu|–|P95 ms",
    "clan_action": "Klan etkinliği|Olay|Oyuncu|–|–",
    "ux_feedback": "Oyuncu öncelikleri|Oy|Oyuncu|–|–",
    "notification_choice": "Bildirim tercihi|İşlem|Oyuncu|–|–",
    "experiment_exposure": "Reklam aralığı|Yapılandırma|Oyuncu|–|–",
}

def query(dataset, until, dry, platform="ANDROID"):
    if platform not in ("ANDROID","WEB"):
        raise ValueError("Geçersiz platform")
    if not re.fullmatch(r'analytics_[0-9]+', dataset):
        raise ValueError('Geçersiz Analytics veri kümesi')
    sql = Path(__file__).with_name('daily.sql').read_text().replace('DATASET_ID', dataset)
    cmd = ['bq','--project_id=sudokumap','--location=EU','--format=json','query','--use_legacy_sql=false',
           '--parameter=platform:STRING:'+platform,'--maximum_bytes_billed=1000000000','--max_rows=100000','--parameter=until:DATE:'+until.isoformat()]
    if dry:
        subprocess.run(cmd+['--dry_run'],input=sql,text=True,check=True)
        return []
    rows = json.loads(subprocess.check_output(cmd,input=sql,text=True))
    if len(rows) >= 100000:
        raise ValueError('Rapor satır sınırına ulaştı')
    return rows

def warnings(rows):
    messages = []
    for row in rows:
        n = int(row['n'])
        if n < 30:
            continue
        if row['section']=='ads' and float(row['z'] or 0)/n >= .15:
            messages.append('Reklam hatası en az %15')
        elif row['section']=='progress' and float(row['z'] or 0)/n >= .4:
            messages.append('Bölümden ayrılma en az %40')
        else:
            continue
        messages[-1] += ' · ' + row['day'] + ' · ' + row['segment']
    return messages

def render(rows, platform="ANDROID"):
    esc = html.escape
    parts = ['''<!doctype html><html lang="tr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>SudokuMap · Oyun analizi</title><style>
body{margin:4vw auto;padding:0 5vw;max-width:1060px;background:#f5f3ed;color:#182d37;font:15px/1.6 system-ui}
h1{font-size:clamp(28px,5vw,48px);margin:8px 0} small{letter-spacing:2px;color:#146555;font-weight:800}
details{background:white;border:1px solid #dadcd6;border-radius:16px;margin:12px 0;overflow:hidden}
summary{padding:16px;font-weight:750;cursor:pointer}div{overflow:auto;max-height:440px}
table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
th,td{padding:10px 16px;border-top:1px solid #ececec;text-align:right;white-space:nowrap}
th{position:sticky;top:0;background:#173b40;color:white}td:nth-child(-n+2){text-align:left}
aside{color:#9a3b13}tr:hover{background:#effaf4}</style>
<small>SUDOKUMAP / ANDROID</small><h1>Oyun analizi</h1>
<p>Ölçüme izin veren cihazlar · Son 30 gün · Gelirler tahminidir ve para birimine göre ayrılır.</p>''']
    if not rows or not any(int(r['n']) for r in rows):
        parts.append('<p>Ölçüm bulunamadı. Veri bağlantısını ve tarih aralığını kontrol edin.</p>')
    for warning in warnings(rows)[:12]:
        parts.append('<aside>'+esc(warning)+'</aside>')
    for key, label in LABELS.items():
        records = [r for r in rows if r['section']==key]
        if not records:
            continue
        title,*cols=label.split('|')
        parts.append('<details'+(' open' if key=='audience' else '')+'><summary>'+title+'</summary><div><table><thead><tr>')
        parts.extend('<th>'+col+'</th>' for col in ['Tarih','Grup',*cols])
        parts.append('</tr></thead><tbody>')
        for row in records:
            n,x,y,z = [float(row[k]) if row[k] is not None else None for k in ('n','x','y','z')]
            if key in ('screen','hour'): x /= 60000
            if key=='sessions': y /= 60000
            if key=='retention': z=100*x/n if n else None
            if key=='audience': z=100*n/y if y else None
            parts.append('<tr><td>'+esc(row['day'])+'</td><td>'+esc(row['segment'] or '–')+'</td>')
            for col,v in zip(cols,[n,x,y,z]):
                val = '–' if col=='–' or v is None else f'{v:.6f}'.rstrip('0').rstrip('.').replace('.',',')
                parts.append('<td>'+val+'</td>')
            parts.append('</tr>')
        parts.append('</tbody></table></div></details>')
    return ''.join(parts).replace('SUDOKUMAP / ANDROID','SUDOKUMAP / '+esc(platform),1)+'</html>'

if __name__ == '__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('dataset')
    parser.add_argument('--platform',choices=['ANDROID','WEB'],default='ANDROID')
    parser.add_argument('--until',type=dt.date.fromisoformat,required=True)
    parser.add_argument('--dry-run',action='store_true')
    args=parser.parse_args()
    data=query(args.dataset,args.until,args.dry_run,args.platform)
    if not args.dry_run:
        output=Path.home()/'SudokuMap-Analytics'
        output.mkdir(mode=0o700,exist_ok=True)
        filename=output/(args.until.isoformat()+'-'+args.platform.lower()+'.html')
        filename.write_text(render(data,args.platform),encoding='utf-8')
        print(filename)
