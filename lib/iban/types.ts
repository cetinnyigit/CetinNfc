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
