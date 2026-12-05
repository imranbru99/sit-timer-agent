import Link from "next/link";
import { ChangeValue } from "@/components/bits";
import { RoundClock } from "@/components/clock";
import { PrintButton } from "@/components/print-button";
import { isoDate, longDate } from "@/lib/dates";
import { sitLine } from "@/lib/sits";
import { enqueueSit } from "@/server/admin-actions";
import { deleteSit } from "@/server/sit-actions";

type SitDetailData = {
  id: string;
  satOn: Date;
  planned: number;
  sat: number;
  worryBefore: number;
  worryAfter: number;
  note: string;
  filedLine: string;
  user?: { name: string; email: string };
};

export function SitDetail({
  sit,
  area,
  canEdit,
  canQueue,
}: {
  sit: SitDetailData;
  area: "desk" | "admin";
  canEdit: boolean;
  canQueue: boolean;
}) {
  const base = area === "admin" ? "/admin/sits" : "/sits";
  const ready = sitLine(sit.planned, sit.sat, sit.worryBefore, sit.worryAfter);
  return (
    <div className="sit-layout">
      <article className="card stack">
        <p className="kicker">{longDate(sit.satOn)}</p>
        <h2>Sat {sit.sat} of {sit.planned}</h2>
        {sit.user ? (
          <p className="muted">
            {sit.user.name} · {sit.user.email}
          </p>
        ) : null}
        <dl className="stat-grid">
          <div>
            <dt>Planned minutes</dt>
            <dd className="num">{sit.planned}</dd>
          </div>
          <div>
            <dt>Minutes sat</dt>
            <dd className="num">{sit.sat}</dd>
          </div>
          <div>
            <dt>Worry before</dt>
            <dd className="num">{sit.worryBefore}</dd>
          </div>
          <div>
            <dt>Worry after</dt>
            <dd className="num">{sit.worryAfter}</dd>
          </div>
          <div>
            <dt>Worry change</dt>
            <dd>
              <ChangeValue before={sit.worryBefore} after={sit.worryAfter} />
            </dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd className="num">{isoDate(sit.satOn)}</dd>
          </div>
        </dl>
        <p className="sentence">{sit.filedLine || "Not filed yet"}</p>
        {sit.filedLine && sit.filedLine !== ready ? (
          <p className="muted">The numbers have moved. The next SIT_CHANGE run replaces this sentence with: {ready}</p>
        ) : null}
        {!sit.filedLine ? <p className="muted">When the job runs and sitEnabled is on, it files: {ready}</p> : null}
        <h3>Note</h3>
        <p>{sit.note || "No note was stored with this sit."}</p>
        <div className="row-actions no-print">
          {canEdit ? (
            <Link className="btn btn-slate" href={`${base}/${sit.id}/edit`}>
              Edit sit
            </Link>
          ) : null}
          <PrintButton />
          {canQueue ? (
            <form action={enqueueSit}>
              <input type="hidden" name="sitId" value={sit.id} />
              <input type="hidden" name="area" value={area} />
              <button className="btn btn-quiet" type="submit">
                Queue SIT_CHANGE
              </button>
            </form>
          ) : null}
        </div>
        {canEdit ? (
          <form action={deleteSit} className="stack no-print">
            <input type="hidden" name="id" value={sit.id} />
            <input type="hidden" name="area" value={area} />
            <label className="check">
              <input name="confirm" type="checkbox" />
              Remove this sit from the desk
            </label>
            <button className="btn btn-danger" type="submit">
              Delete sit
            </button>
          </form>
        ) : null}
      </article>
      <RoundClock planned={sit.planned} sat={sit.sat} />
    </div>
  );
}
