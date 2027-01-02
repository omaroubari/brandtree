import Choice from "./Choice";
import { Switch } from "brandtree/components/ui/switch.tsx";
import { Button } from "brandtree/components/ui/button.tsx";
import { Input } from "brandtree/components/ui/input.tsx";
import { ArrowUpRightIcon } from "@phosphor-icons/react/ArrowUpRight";
import { UsersIcon } from "@phosphor-icons/react/Users";
import { ChartLineUpIcon } from "@phosphor-icons/react/ChartLineUp";
import { DownloadSimpleIcon } from "@phosphor-icons/react/DownloadSimple";
import { StackIcon } from "@phosphor-icons/react/Stack";
import { CheckIcon } from "@phosphor-icons/react/Check";
import { EnvelopeSimpleOpenIcon } from "@phosphor-icons/react/EnvelopeSimpleOpen";
import { BellIcon } from "@phosphor-icons/react/Bell";
import { ArchiveIcon } from "@phosphor-icons/react/Archive";
import { ArrowBendUpLeftIcon } from "@phosphor-icons/react/ArrowBendUpLeft";
import { PlusIcon } from "@phosphor-icons/react/Plus";
import { useState } from "react";
import "./exhibits.css";

const reports = [
  {
    label: "Page views",
    Icon: ChartLineUpIcon,
    totals: ["2,486", "9,641", "31,820"],
    growth: [18.2, 14.6, 22.7],
  },
  {
    label: "Visitors",
    Icon: UsersIcon,
    totals: ["1,042", "4,891", "12,972"],
    growth: [9.6, 12.4, 8.1],
  },
  {
    label: "Downloads",
    Icon: DownloadSimpleIcon,
    totals: ["326", "1,246", "3,950"],
    growth: [7.2, 10.1, 16.4],
  },
];
const periods = ["Last 7 days", "Last 30 days", "Last 90 days"];
const trend = [
  36, 45, 35, 56, 51, 73, 48, 57, 68, 75, 64, 91, 72, 56, 65, 49, 61, 74, 86,
  70, 79, 92, 84, 100,
];
const channels = ["Direct", "Search", "Social", "Referral", "Other"];

function Workspace({ name }: { name: string }) {
  const [tab, setTab] = useState(0);
  const [period, setPeriod] = useState(0);
  const report = reports[tab];
  return (
    <section className="sample workspace" aria-label="Analytics preview">
      <nav aria-label="Reports">
        <strong>
          <span>
            <StackIcon size={17} />
          </span>
          {name}
        </strong>
        {reports.map(({ Icon, label }, i) => (
          <Button
            variant="ghost"
            key={label}
            aria-pressed={i === tab}
            onClick={() => setTab(i)}>
            <Icon size={16} />
            {label}
          </Button>
        ))}
      </nav>
      <div className="report">
        <div className="line">
          <h2>{report.label}</h2>
          <Choice
            editor={false}
            label="Reporting period"
            value={periods[period]}
            options={periods}
            onChange={(value) => setPeriod(periods.indexOf(value))}
          />
        </div>
        <div className="metric" aria-live="polite">
          {report.totals[period]}
          <small>
            <ArrowUpRightIcon size={15} />
            {report.growth[period]}%
          </small>
        </div>
        <div
          className="bars"
          role="img"
          aria-label={
            report.label +
            " by channel over the " +
            periods[period].toLowerCase()
          }>
          {trend.map((_, i) => {
            const height = trend[(i + 5 * tab + 3 * period) % trend.length];
            return (
              <div key={i} style={{ height: height + "%" }}>
                {[5, 4, 3, 2, 1].map((n) => (
                  <i
                    key={n}
                    style={{
                      background: "var(--chart-" + n + ")",
                      flex: [
                        0,
                        8 + (height % 8),
                        3 + (i % 4),
                        2 + (i % 3),
                        1 + (i % 2),
                        1,
                      ][n],
                    }}
                  />
                ))}
              </div>
            );
          })}
        </div>
        <div className="legend">
          {channels.map((label, i) => (
            <span key={label}>
              <i style={{ background: "var(--chart-" + (i + 1) + ")" }} />
              {label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Invite({ name }: { name: string }) {
  const [saved, setSaved] = useState(false);
  return (
    <section className="sample">
      <h2>
        <EnvelopeSimpleOpenIcon size={18} />
        Invite a teammate
      </h2>
      <p>Give someone access to {name}.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        onReset={() => setSaved(false)}>
        <label>
          Email address
          <Input
            type="email"
            required
            placeholder="alex@example.com"
            onChange={() => setSaved(false)}
          />
        </label>
        <div className="controls">
          <Button type="submit" disabled={saved}>
            {saved ? (
              <>
                <CheckIcon />
                Added
              </>
            ) : (
              <>
                <PlusIcon />
                Add member
              </>
            )}
          </Button>
          <Button type="reset" variant="secondary">
            Clear
          </Button>
        </div>
      </form>
    </section>
  );
}

export default function Exhibits({ name }: { name: string }) {
  const [archived, setArchived] = useState(false);
  return (
    <main className="specimens">
      <h1 className="caption-line">01 &nbsp; / &nbsp; Workspace</h1>
      <Workspace name={name} />
      <div className="caption-line">02 &nbsp; / &nbsp; Forms & actions</div>
      <div className="samples">
        <Invite name={name} />
        <section className="sample">
          <h2>
            <BellIcon size={18} />
            Notifications
          </h2>
          <p>Choose what lands in your inbox.</p>
          {["Project updates", "Weekly digest", "Mentions"].map((item, i) => (
            <label className="line toggle" key={item}>
              {item}
              <Switch aria-label={item} defaultChecked={i !== 1} />
            </label>
          ))}
        </section>
      </div>
      <div className="caption-line">03 &nbsp; / &nbsp; Feedback</div>
      <section className="sample line feedback">
        <h2 aria-live="polite">
          {archived ? (
            <>
              <CheckIcon size={17} />
              Project archived
            </>
          ) : (
            <>
              <ArchiveIcon size={17} />
              Archive project?
            </>
          )}
        </h2>
        <Button variant="ghost" onClick={() => setArchived(!archived)}>
          {archived ? (
            <>
              <ArrowBendUpLeftIcon size={15} />
              Undo
            </>
          ) : (
            "Archive"
          )}
        </Button>
      </section>
    </main>
  );
}
