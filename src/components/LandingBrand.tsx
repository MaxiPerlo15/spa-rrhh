import Image from 'next/image'
import Link from 'next/link'
import styles from './Landing.module.css'

export default function LandingBrand() {
  return (
    <Link href="/" className={styles.brand}>
      <Image src="/marca.svg" alt="" width={50} height={44} />
      <span>Meinardi <b>&amp;</b> Perlo<small>Recursos Humanos</small></span>
    </Link>
  )
}
