import { Instagram, Linkedin } from 'lucide-react'
import { business } from '@/config/business'

export function SocialLinks() {
 return <div className="social-links" aria-label="Social media">
  <a href={business.instagram} target="_blank" rel="noopener noreferrer" aria-label="Doctor Mortgages on Instagram" title="Instagram"><Instagram size={17} aria-hidden="true"/></a>
  <a href={business.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Meet Patel on LinkedIn" title="LinkedIn"><Linkedin size={17} aria-hidden="true"/></a>
 </div>
}
