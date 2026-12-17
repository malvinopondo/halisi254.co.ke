import { MessageCircle } from 'lucide-react'
import { STORE_CONTACT } from '@/lib/store-config'

// Shows nothing until a WhatsApp number is set in lib/store-config.ts.
export function WhatsAppLink({ message, label = 'Chat on WhatsApp' }: { message: string; label?: string }) {
  if (!STORE_CONTACT.whatsapp) return null
  return <a className="whatsapp-button" href={`https://wa.me/${STORE_CONTACT.whatsapp}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> {label}</a>
}
