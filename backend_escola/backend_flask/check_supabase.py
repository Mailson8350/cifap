import psycopg2
c = psycopg2.connect('postgresql://postgres.xzdzfnkkkzsgjqgahpau:cifap%402026%21@aws-1-eu-west-1.pooler.supabase.com:5432/postgres')
cur = c.cursor()
cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE' ORDER BY table_name")
tables = [r[0] for r in cur.fetchall()]
print(f"Tabelas no Supabase ({len(tables)}):")
for t in tables:
    cur.execute(f'SELECT count(*) FROM "{t}"')
    n = cur.fetchone()[0]
    print(f"  {t}: {n} registro(s)")
c.close()
