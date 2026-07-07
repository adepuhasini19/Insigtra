import { fmtNumber, fmtInt } from '../../utils/formatters'
import './StatsTable.css'

export default function StatsTable({ columnStats }) {
  return (
    <div className="stats-table-wrap card">
      <h3 className="stats-title">Column statistics</h3>
      <div className="stats-scroll">
        <table className="stats-table">
          <thead>
            <tr>
              <th>Column</th>
              <th>Type</th>
              <th>Count</th>
              <th>Missing</th>
              <th>Unique</th>
              <th>Mean</th>
              <th>Std</th>
              <th>Min</th>
              <th>Max</th>
              <th>Top values</th>
            </tr>
          </thead>
          <tbody>
            {columnStats.map(cs => (
              <tr key={cs.column}>
                <td className="col-name">{cs.column}</td>
                <td>
                  <span className={`badge ${cs.dtype === 'numeric' ? 'badge-blue' : cs.dtype === 'datetime' ? 'badge-gold' : 'badge-gray'}`}>
                    {cs.dtype}
                  </span>
                </td>
                <td>{fmtInt(cs.count)}</td>
                <td className={cs.missing > 0 ? 'missing-warn' : ''}>{fmtInt(cs.missing)}</td>
                <td>{fmtInt(cs.unique)}</td>
                <td>{cs.mean != null ? fmtNumber(cs.mean) : '—'}</td>
                <td>{cs.std  != null ? fmtNumber(cs.std)  : '—'}</td>
                <td>{cs.min  != null ? fmtNumber(cs.min)  : '—'}</td>
                <td>{cs.max  != null ? fmtNumber(cs.max)  : '—'}</td>
                <td className="top-vals">
                  {cs.top_values?.slice(0, 3).join(', ') ?? '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
