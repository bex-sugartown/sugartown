import { ExternalLink } from 'lucide-react'
import { SOCIAL_ICONS } from '../../lib/socialIcons'
import styles from './SocialLink.module.css'

export default function SocialLink({ platform, url, label }) {
  const IconComponent = SOCIAL_ICONS[platform] || ExternalLink
  const isExternal = url?.startsWith('http')

  return (
    <a
      href={url}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={styles.socialLink}
      aria-label={label}
      title={label}
    >
      <IconComponent size={20} color="currentColor" className={styles.icon} />
    </a>
  )
}
