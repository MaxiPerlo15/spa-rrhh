import Image from 'next/image'

export default function AdminBrand() {
  return (
    <span className="admin-brand">
      <Image src="/marca.svg" alt="" width={50} height={44} className="admin-brand-mark" />
      <span className="admin-brand-name">
        Meinardi <b>&amp;</b> Perlo
        <small>Recursos Humanos</small>
      </span>
    </span>
  )
}
