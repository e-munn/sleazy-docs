"""Keep Supabase recognition rows in sync with the shipped offline directory."""
import json, pathlib
root=pathlib.Path(__file__).resolve().parents[1]
rows=json.loads((root/'src/sleazy/library-directory.json').read_text())
def quote(s): return "'"+s.replace("'","''")+"'"
values=',\n'.join('('+','.join(quote(row.get('handle',row.get('repo',row['name'])) if key=='name' else row[key]) for key in ['id','name','origin'])+')' for row in rows)
sql='-- Generated from src/sleazy/library-directory.json; safe to rerun.\ninsert into public.libraries(id,name,origin) values\n'+values+'\non conflict(id) do update set name=excluded.name,origin=excluded.origin;\n'
(root/'supabase/seed-library-directory.sql').write_text(sql)
print(sql)
