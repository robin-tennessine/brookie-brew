import type { Employee } from '../api/services'

interface Props {
  employee: Employee
  onClose: () => void
}

const DEPT_COLOR: Record<string, string> = {
  management: '#1D4ED8',
  barista:    '#c8a97e',
  kitchen:    '#16A34A',
  admin:      '#7C3AED',
}

const BRANCH_LABEL: Record<string, string> = {
  thonglor:    'Thonglor',
  asok:        'Asok',
  centralworld:'Central World',
  siamparagon: 'Siam Paragon',
  iconsiam:    'ICON SIAM',
  ari:         'Ari',
  silom:       'Silom',
  sathorn:     'Sathorn',
  all:         'HQ / All Branches',
}

const SHIFT_LABEL: Record<string, string> = {
  morning:   'Morning',
  afternoon: 'Afternoon',
  flex:      'Flexible',
  split:     'Split',
}

function initials(name: string) {
  return name.trim().split(' ').map(w => w[0]).slice(0, 2).join('')
}

function tenureStr(startDate: string) {
  const ms  = new Date('2026-12-23').getTime() - new Date(startDate).getTime()
  const mo  = Math.floor(ms / (30.44 * 24 * 3600 * 1000))
  const y   = Math.floor(mo / 12)
  const m   = mo % 12
  if (y === 0) return `${m}mo`
  if (m === 0) return `${y}yr`
  return `${y}yr ${m}mo`
}

export default function EmployeeCard({ employee, onClose }: Props) {
  const empId    = `BB-E-${String(employee.id).padStart(4, '0')}`
  const color    = DEPT_COLOR[employee.department] ?? '#555'
  const ini      = initials(employee.name)
  const tenure   = tenureStr(employee.startDate)
  const branch   = BRANCH_LABEL[employee.branch] ?? employee.branch
  const shift    = SHIFT_LABEL[employee.shift]   ?? employee.shift

  const rows: [string, string][] = [
    ['Dept',   employee.department.charAt(0).toUpperCase() + employee.department.slice(1)],
    ['Branch', branch],
    ['Shift',  shift],
    ['Tenure', tenure],
  ]

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(6px)' }}
    >
      <div onClick={e => e.stopPropagation()} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18 }}>

        {/* Card */}
        <div style={{ width: 240, borderRadius: 18, background: '#fff', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.6)' }}>

          {/* Black header */}
          <div style={{ background: '#000', padding: '24px 24px 52px', textAlign: 'center', position: 'relative' }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#c8a97e', fontFamily: "'Playfair Display', Georgia, serif", letterSpacing: '0.01em' }}>Brookie Brew.</div>
            <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.14em', marginTop: 3, fontFamily: "'Balto','DM Sans',sans-serif" }}>STAFF IDENTIFICATION</div>
          </div>

          {/* Avatar — overlaps header */}
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: -40, position: 'relative', zIndex: 1 }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '3px solid #fff', boxShadow: '0 4px 16px rgba(0,0,0,0.25)' }}>
              <span style={{ fontSize: 24, fontWeight: 700, color: '#fff', fontFamily: "'Balto','DM Sans',sans-serif" }}>{ini}</span>
            </div>
          </div>

          {/* Body */}
          <div style={{ padding: '12px 24px 28px', textAlign: 'center' }}>
            <div style={{ fontSize: 17, fontWeight: 600, color: '#1a1a1a', fontFamily: "'Playfair Display', Georgia, serif", marginTop: 4, lineHeight: 1.3 }}>{employee.name}</div>
            <div style={{ fontSize: 11, color: '#888', textTransform: 'capitalize', marginTop: 3, fontFamily: "'Balto','DM Sans',sans-serif" }}>{employee.role}</div>

            <div style={{ margin: '16px 0 12px', height: 1, background: '#e1dcd6' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {rows.map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 9, color: '#bbb', letterSpacing: '0.08em', fontFamily: "'Balto','DM Sans',sans-serif" }}>{label.toUpperCase()}</span>
                  <span style={{ fontSize: 12, color: '#333', fontFamily: "'Balto','DM Sans',sans-serif" }}>{value}</span>
                </div>
              ))}
            </div>

            <div style={{ margin: '16px 0 12px', height: 1, background: '#e1dcd6' }} />

            <div style={{ fontFamily: "'Courier New', monospace", fontSize: 14, color: '#1a1a1a', letterSpacing: '0.12em', fontWeight: 600 }}>{empId}</div>
            <div style={{ fontSize: 10, color: '#aaa', marginTop: 4, fontFamily: "'Balto','DM Sans',sans-serif" }}>
              Since {new Date(employee.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onClose} style={{ padding: '8px 22px', borderRadius: 8, border: '1px solid rgba(255,255,255,0.18)', background: 'transparent', color: '#fff', fontSize: 13, cursor: 'pointer', fontFamily: "'Balto','DM Sans',sans-serif" }}>
            Close
          </button>
          <button onClick={() => window.print()} style={{ padding: '8px 22px', borderRadius: 8, border: 'none', background: '#fff', color: '#000', fontSize: 13, cursor: 'pointer', fontWeight: 500, fontFamily: "'Balto','DM Sans',sans-serif" }}>
            Print Card
          </button>
        </div>

      </div>
    </div>
  )
}
