/**
 * IBAN sayfasının veri modeli.
 *
 * Sayfa bu tipi tüketir; verinin query param'dan mı yoksa ileride
 * veritabanından mı (/iban/[slug]) geldiğini bilmez.
 */
export interface IbanProfile {
  /** İşletme adı. Sayfanın başlığı olarak görünür. */
  businessName: string
  /** Boşluksuz, büyük harf IBAN. Örn: TR330006100519786457841326 */
  iban: string
  /** Hesap sahibinin adı soyadı / ticari unvanı. */
  holder: string
  /** Banka adı. Opsiyonel. */
  bank?: string
  /** Müşteriye gösterilecek kısa not. Örn: "Açıklamaya masa numaranızı yazın." */
  note?: string
}

export interface IbanProfileError {
  field: 'iban' | 'holder' | 'name' | 'general'
  message: string
}

export type IbanProfileResult =
  | { ok: true; profile: IbanProfile; warnings: IbanProfileError[] }
  | { ok: false; errors: IbanProfileError[] }

/**
 * Kart sayfasında gösterilen tek bir banka hesabı.
 *
 * Her hesap kendi `IbanProfile`'ını taşır — yani seçim listesinden bir hesaba
 * girildiğinde gösterilen ekran, tek IBAN'lı bir kayıtta gösterilen ekranla
 * aynı bileşenin aynı tipiyle çizilir. İkisi ayrışamaz.
 */
export interface IbanAccountView {
  /** Seçim durumu ve React key'i için kararlı kimlik. */
  key: string
  /** Listede görünen etiket: banka adı, yoksa hesap sahibi. */
  label: string
  profile: IbanProfile
  warnings: IbanProfileError[]
}

/**
 * Bir kaydın kart sayfasına hazır hâli.
 *
 * `accounts` tek elemanlıysa sayfa doğrudan IBAN'ı gösterir; birden fazlaysa
 * önce banka seçim listesi çıkar. Bu karar sayfada değil, `IbanView` içinde.
 */
export type IbanAccountsResult =
  | {
      ok: true
      businessName: string
      accounts: IbanAccountView[]
    }
  | { ok: false; errors: IbanProfileError[] }
