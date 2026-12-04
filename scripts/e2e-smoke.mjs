/**
 * Uçtan uca duman testi (geçici doğrulama betiği).
 * Çalıştırmadan önce: `npx prisma dev` + `npx next dev -p 3113` ayakta olmalı.
 */
import crypto from 'node:crypto'
import 'dotenv/config'
import pg from 'pg'

const BASE = process.env.E2E_BASE ?? 'http://localhost:3113'
const PASSWORD = process.env.ADMIN_PASSWORD
const SECRET = process.env.AUTH_SECRET ?? 'nfc-admin'

// Bu betik veritabanına test kaydı yazar ve siler.
// Üretim veritabanına karşı çalıştırılmasını kesinlikle engelle.
const dbUrl = process.env.DATABASE_URL ?? ''
if (!/@(localhost|127\.0\.0\.1)[:/]/.test(dbUrl)) {
  console.error(
    'DURDURULDU: Bu betik yalnızca yerel veritabanında çalışır.\n' +
      'DATABASE_URL localhost’u göstermiyor — üretim verisine dokunmamak için çıkılıyor.'
  )
  process.exit(1)
}

const token = crypto
  .createHash('sha256')
  .update(`${PASSWORD}:${SECRET}`)
  .digest('hex')

const results = []
const check = (name, pass, detail = '') => results.push({ name, pass, detail })

const get = (path, cookie) =>
  fetch(BASE + path, {
    redirect: 'manual',
    headers: cookie ? { cookie } : {},
  })

// --- 1-2. Yetkisiz erişim ----------------------------------------------
for (const path of ['/olustur', '/kayitlar']) {
  const res = await get(path)
  const loc = res.headers.get('location') ?? ''
  check(
    `${path} parolasiz -> /giris'e yonlendirir`,
    [307, 302].includes(res.status) && loc.includes('/giris'),
    `status=${res.status}`
  )
}

// --- 3. Yanlış çerez ---------------------------------------------------
{
  const res = await get('/olustur', 'nfc_admin=yanlisdeger')
  const loc = res.headers.get('location') ?? ''
  check(
    '/olustur yanlis cerezle -> reddedilir',
    [307, 302].includes(res.status) && loc.includes('/giris'),
    `status=${res.status}`
  )
}

// --- 4. Doğru çerez ----------------------------------------------------
const authCookie = `nfc_admin=${token}`
{
  const res = await get('/olustur', authCookie)
  const body = await res.text()
  check(
    '/olustur dogru parolayla -> 200 + form',
    res.status === 200 && body.includes('Kart adresi'),
    `status=${res.status}`
  )
}

// --- 5. Veri hazırlığı -------------------------------------------------
const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
await client.connect()

await client.query(`DELETE FROM "IbanRecord" WHERE slug = ANY($1)`, [
  ['test-kahvecisi', 'pasif-kayit', 'coklu-hesap'],
])

/** Kayıt + hesapları. Hesaplar `position` sırasıyla yazılır. */
async function seedRecord(
  { slug, businessName = null, holder, note = null, internalNote = null, active = true },
  accounts
) {
  const id = crypto.randomUUID()

  await client.query(
    `INSERT INTO "IbanRecord"
     (id, slug, "businessName", holder, note, "internalNote", active, "updatedAt")
     VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())`,
    [id, slug, businessName, holder, note, internalNote, active]
  )

  for (const [position, account] of accounts.entries()) {
    await client.query(
      `INSERT INTO "IbanAccount" (id, "recordId", iban, bank, holder, position)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        crypto.randomUUID(),
        id,
        account.iban,
        account.bank ?? null,
        account.holder ?? null,
        position,
      ]
    )
  }

  return id
}

await seedRecord(
  {
    slug: 'test-kahvecisi',
    businessName: 'Test Kahvecisi',
    holder: 'Ahmet Yılmaz',
    note: 'Açıklamaya masa numaranızı yazınız.',
    internalNote: '0532 000 00 00',
  },
  [{ iban: 'TR330006100519786457841326', bank: 'Örnek Bankası' }]
)

await seedRecord(
  { slug: 'pasif-kayit', holder: 'Pasif Müşteri', active: false },
  [{ iban: 'TR330006100519786457841326' }]
)

// Çoklu hesap: kart okutulunca önce seçim listesi çıkmalı.
await seedRecord(
  {
    slug: 'coklu-hesap',
    businessName: 'Çoklu Hesap Lokantası',
    holder: 'Mehmet Demir',
  },
  [
    { iban: 'TR330006100519786457841326', bank: 'Ziraat Bankası' },
    { iban: 'TR730006200001234567890123', bank: 'Garanti BBVA' },
  ]
)

// --- 6. Kart sayfası ---------------------------------------------------
{
  const res = await get('/i/test-kahvecisi')
  const body = await res.text()
  check('/i/test-kahvecisi -> 200', res.status === 200, `status=${res.status}`)
  check(
    'IBAN dortlu gruplanmis gosteriliyor',
    body.includes('IBAN: TR33 0006 1005 1978 6457 8413 26')
  )
  check('Isletme adi gorunuyor', body.includes('Test Kahvecisi'))
  check('Hesap sahibi gorunuyor', body.includes('Ahmet Yılmaz'))
  check('Not gorunuyor', body.includes('masa numaranızı'))
  check('Sayfa noindex', body.includes('noindex'))
  check(
    'IC NOT musteriye SIZMIYOR',
    !body.includes('0532 000 00 00'),
    'internalNote kart sayfasinda gorunmemeli'
  )
}

// --- 6b. Çoklu hesap: seçim listesi ------------------------------------
{
  const res = await get('/i/coklu-hesap')
  const body = await res.text()
  check('/i/coklu-hesap -> 200', res.status === 200, `status=${res.status}`)
  check('Hesap sayisi basligda gorunuyor', body.includes('2 hesap'))
  check('Secim yonlendirmesi gorunuyor', body.includes('hesabı seçin'))
  check('Birinci banka listede', body.includes('Ziraat Bankası'))
  check('Ikinci banka listede', body.includes('Garanti BBVA'))
  check(
    'Her iki IBAN listede alt alta',
    body.includes('TR33 0006 1005 1978 6457 8413 26') &&
      body.includes('TR73 0006 2000 0123 4567 8901 23')
  )
  check(
    'Tek hesapli kayitta secim listesi CIKMIYOR',
    !(await (await get('/i/test-kahvecisi')).text()).includes('hesabı seçin')
  )
}

// --- 7-8. Pasif ve olmayan kayıt ---------------------------------------
{
  const res = await get('/i/pasif-kayit')
  check('Pasif kayit -> 404', res.status === 404, `status=${res.status}`)
}
{
  const res = await get('/i/hic-olmayan-kayit')
  check('Olmayan slug -> 404', res.status === 404, `status=${res.status}`)
}

// --- 9. Liste ekranı ---------------------------------------------------
{
  const res = await get('/kayitlar', authCookie)
  const body = await res.text()
  check('/kayitlar -> 200', res.status === 200, `status=${res.status}`)
  check('Listede kayit gorunuyor', body.includes('Test Kahvecisi'))
  check('Pasif kayit rozetiyle gorunuyor', body.includes('Yayında değil'))
  check('Ic not listede gorunuyor', body.includes('0532 000 00 00'))
}

// --- 10. Arama ---------------------------------------------------------
{
  const res = await get('/kayitlar?q=kahve', authCookie)
  const body = await res.text()
  check(
    'Arama eslesen kaydi buluyor',
    res.status === 200 && body.includes('Test Kahvecisi')
  )
  const res2 = await get('/kayitlar?q=zzzbulunamaz', authCookie)
  const body2 = await res2.text()
  check('Arama eslesmeyeni eliyor', !body2.includes('Test Kahvecisi'))
}

// --- 11. IBAN ile arama ------------------------------------------------
{
  const res = await get('/kayitlar?q=TR33%200006', authCookie)
  const body = await res.text()
  check('Bosluklu IBAN ile arama calisiyor', body.includes('Test Kahvecisi'))
}

// --- 12. Eski usul query link ------------------------------------------
{
  const res = await get(
    '/iban?i=TR330006100519786457841326&h=Eski%20Kart&n=Eski%20Isletme'
  )
  const body = await res.text()
  check(
    'Eski /iban?... linkleri hala calisiyor',
    res.status === 200 && body.includes('Eski Kart')
  )
}

// --- 13. Giriş sayfası -------------------------------------------------
{
  const res = await get('/giris')
  const body = await res.text()
  check(
    '/giris parolasiz aciliyor',
    res.status === 200 && body.includes('Yönetim girişi')
  )
}

await client.end()

let failed = 0
for (const r of results) {
  if (!r.pass) failed += 1
  console.log(
    `${r.pass ? 'GECTI' : 'KALDI'}  ${r.name}${r.detail ? `  [${r.detail}]` : ''}`
  )
}
console.log(`\n${results.length - failed}/${results.length} test gecti.`)
process.exit(failed > 0 ? 1 : 0)
