import type { Metadata } from "next";
import { PageHead } from "@/components/bits";

export const metadata: Metadata = {
  title: "Comparison",
  description: "Sit Timer compared with a kitchen timer and a paper log: what is stored, filed, and exported.",
};

export default function ComparisonPage() {
  return (
    <main id="main" className="wrap page">
      <PageHead
        kicker="Comparison"
        title="A kitchen timer, a paper log, this desk"
        lede="Sit Timer keeps the glance of a round clock and adds a sentence the paper log would have to write by hand."
      />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Kitchen timer</th>
              <th>Paper log</th>
              <th>Sit Timer</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>What you see</th>
              <td>A countdown</td>
              <td>A ruled page</td>
              <td>A round clock and a paper card</td>
            </tr>
            <tr>
              <th>What is stored</th>
              <td>Nothing after the bell</td>
              <td>Whatever you write</td>
              <td>Planned, sat, worry before, worry after, optional note</td>
            </tr>
            <tr>
              <th>What is filed</th>
              <td>No sentence</td>
              <td>Only if you compose one</td>
              <td>Sat of planned. Worry change after minus before.</td>
            </tr>
            <tr>
              <th>Export</th>
              <td>None</td>
              <td>A photocopy</td>
              <td>CSV of minutes and scores only</td>
            </tr>
            <tr>
              <th>Emergency note</th>
              <td>Not applicable</td>
              <td>The page keeps the ink</td>
              <td>The note is not stored. The screen shows three lines and stops.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
