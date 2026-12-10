/**
 * DriftLens project page (Jira, UI Kit 2) — sprint health dashboard.
 * Data comes from the Forge resolver `getDashboard`, which analyses the
 * active sprint (or the built-in sample, labelled as such).
 */
import ForgeReconciler, {
  Box,
  Button,
  Heading,
  Inline,
  Lozenge,
  ProgressBar,
  SectionMessage,
  Stack,
  Text,
  useProductContext,
} from "@forge/react";
import { invoke } from "@forge/bridge";
import { useEffect, useState } from "react";

type Dashboard = {
  dataSource: string;
  drift: any;
  stale: any;
  focus: any;
};

function verdictAppearance(verdict: string) {
  if (verdict === "On track") return "success";
  if (verdict === "Watch") return "inprogress";
  if (verdict === "At risk") return "moved";
  return "removed";
}

const App = () => {
  const context = useProductContext();
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<Dashboard>("getDashboard", {})
      .then(setData)
      .catch((e: any) => setError(String(e?.message || e)));
  }, []);

  if (error) {
    return (
      <Stack space="space.200">
        <Heading as="h1">DriftLens — Sprint health</Heading>
        <SectionMessage title="Could not load the sprint" appearance="error">
          <Text>{error}</Text>
        </SectionMessage>
      </Stack>
    );
  }
  if (!data) {
    return (
      <Stack space="space.200">
        <Heading as="h1">DriftLens — Sprint health</Heading>
        <Text>Loading sprint analysis…</Text>
      </Stack>
    );
  }

  const { drift, stale, focus } = data;
  return (
    <Stack space="space.300">
      <Inline space="space.200" alignBlock="center">
        <Heading as="h1">
          {drift.sprint.name} — {drift.score}/100
        </Heading>
        <Lozenge appearance={verdictAppearance(drift.verdict)}>{drift.verdict}</Lozenge>
      </Inline>
      <Text>
        Goal: {drift.sprint.goal} · As of {drift.asOf} · Project {(context as any)?.extension?.project?.key || "—"}
      </Text>
      {data.dataSource === "sample" && (
        <SectionMessage title="Demo data" appearance="information">
          <Text>
            No board is connected yet, so this page shows the built-in Falcon Sprint 24 sample. Pass a board ID to the
            MCP tools (or install on a board) to analyse live Jira data.
          </Text>
        </SectionMessage>
      )}
      <ProgressBar value={drift.score / 100} ariaLabel={`Sprint health ${drift.score} out of 100`} />
      <Box>
        <Heading as="h2">Drift — what moved</Heading>
        <Text>
          Scope growth {drift.rates.scopeCreepPct}% · Done {drift.rates.donePct}% vs {drift.rates.expectedDonePct}%
          expected · Unestimated {drift.rates.unestimatedPct}% · Churn {drift.rates.churnPct}%
        </Text>
        {drift.findings.map((f: any, i: number) => (
          <Text key={i}>• {f.text}</Text>
        ))}
      </Box>
      <Box>
        <Heading as="h2">Stale &amp; blocked — {stale.counts.stale} stale, {stale.counts.blocked} blocked</Heading>
        {stale.stale.slice(0, 5).map((i: any) => (
          <Text key={i.key}>
            • {i.key} — {i.summary} ({i.severity}, {i.ageDays} days quiet)
          </Text>
        ))}
        {stale.blocked.map((i: any) => (
          <Text key={i.key}>
            • {i.key} — blocked {i.blockedDays} day(s){i.blockedBy ? ` by ${i.blockedBy}` : ""}
          </Text>
        ))}
        {stale.counts.stale === 0 && stale.counts.blocked === 0 && <Text>Nothing stale or blocked.</Text>}
      </Box>
      <Box>
        <Heading as="h2">Focus — bus factor {focus.busFactor}</Heading>
        {focus.flags.map((f: any, i: number) => (
          <Text key={i}>• {f.text}</Text>
        ))}
      </Box>
      <Button
        appearance="primary"
        onClick={async () => {
          const refreshed = await invoke<Dashboard>("getDashboard", {});
          setData(refreshed);
        }}
      >
        Refresh analysis
      </Button>
    </Stack>
  );
};

ForgeReconciler.render(<App />);
