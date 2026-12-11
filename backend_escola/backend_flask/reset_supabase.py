import psycopg2
c = psycopg2.connect('postgresql://postgres.xzdzfnkkkzsgjqgahpau:cifap%402026%21@aws-1-eu-west-1.pooler.supabase.com:5432/postgres')
c.autocommit = True
cur = c.cursor()
# Ordem reversa de FK não é crítica aqui (TRUNCATE CASCADE resolve)
cur.execute("TRUNCATE TABLE institutions, institution_settings, system_settings, themes, usuarios, email_settings, cursos, curso_documentos, noticias, eventos, testemunhos, galeria, candidaturas, documentos, contatos, email_responses, institutional_info, encarregados, alunos, boletins RESTART IDENTITY CASCADE")
print("Tabelas zeradas.")
cur.execute("SELECT count(*) FROM institutions")
print("institutions:", cur.fetchone()[0])
c.close()
