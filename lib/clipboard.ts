/**
 * Panoya kopyalama, üç kademeli yedekle:
 *  1. navigator.clipboard   — modern tarayıcılar, güvenli bağlam (https)
 *  2. execCommand('copy')   — eski Android/iOS tarayıcıları
 *  3. false döner           — çağıran taraf kullanıcıya elle seçmesini söyler
 *
 * Yalnızca tarayıcıda çağrılmalıdır.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // İzin reddedildi veya güvensiz bağlam — yedek yönteme düş.
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    // Ekran dışına almak yerine görünmez konumlandırma: iOS'ta odak kaymasını
    // ve sayfanın zıplamasını engeller.
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.top = '0'
    textarea.style.left = '0'
    textarea.style.opacity = '0'
    textarea.style.pointerEvents = 'none'
    document.body.appendChild(textarea)

    textarea.select()
    textarea.setSelectionRange(0, text.length) // iOS için gerekli
    const succeeded = document.execCommand('copy')
    document.body.removeChild(textarea)
    return succeeded
  } catch {
    return false
  }
}
