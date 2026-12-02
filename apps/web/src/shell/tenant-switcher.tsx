export interface TenantOption {
  id: string
  name: string
}

/** Placeholder for the tenant switcher (P1 builds it for real). Label words come from the registry via props. */
export function TenantSwitcher(props: {
  label: string
  tenants: readonly TenantOption[]
  activeId?: string
  onSwitch: (id: string) => void
}) {
  return (
    <label>
      {props.label}
      <select value={props.activeId ?? ""} onChange={(e) => props.onSwitch(e.target.value)}>
        {props.tenants.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </select>
    </label>
  )
}
