import Link from "next/link";
import { ChangeValue } from "@/components/bits";
import { isoDate } from "@/lib/dates";

export type SitListRow = {
  id: string;
  satOn: Date;
  planned: number;
  sat: number;
  worryBefore: number;
  worryAfter: number;
  filedLine: string;
  user?: { name: string; email: string };
};

export function SitFilters({ q, status }: { q: string; status: string }) {
  return (
    <form className="filters" method="get">
      <label>
        Search
        <input name="q" defaultValue={q} placeholder="Note or sentence" />
      </label>
      <label>
        Status
        <select name="status" defaultValue={status}>
          <option value="">Any</option>
          <option value="filed">Filed</option>
          <option value="open">Not filed</option>
          <option value="eased">Change below zero</option>
          <option value="flat">Change is zero</option>
          <option value="rose">Change above zero</option>
        </select>
      </label>
      <button className="btn btn-slate" type="submit">
        Filter
      </button>
    </form>
  );
}

export function SitTable({ rows, base, showPerson }: { rows: SitListRow[]; base: string; showPerson?: boolean }) {
  if (!rows.length) return <p className="muted">No sits match this list.</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date</th>
            {showPerson ? <th>Person</th> : null}
            <th>Planned</th>
            <th>Sat</th>
            <th>Before</th>
            <th>After</th>
            <th>Change</th>
            <th>Filed sentence</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`${base}/${row.id}`}>{isoDate(row.satOn)}</Link>
              </td>
              {showPerson ? <td>{row.user?.name}</td> : null}
              <td className="num">{row.planned}</td>
              <td className="num">{row.sat}</td>
              <td className="num">{row.worryBefore}</td>
              <td className="num">{row.worryAfter}</td>
              <td>
                <ChangeValue before={row.worryBefore} after={row.worryAfter} />
              </td>
              <td>{row.filedLine || "Not filed yet"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
