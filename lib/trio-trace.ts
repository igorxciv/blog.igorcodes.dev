// The two one-job programs in "Four spaces", not a general Trio scheduler.
export type Placement = "inside" | "outside";

const events = {
  schedule: {
    task: "main",
    label: "start_soon(job)",
    shortLabel: "start_soon",
    explanation: "main schedules job and keeps running.",
  },
  done: {
    task: "main",
    label: 'print("done")',
    shortLabel: '"done"',
    explanation: 'main prints "done".',
    output: "done",
  },
  wait: {
    task: "main",
    label: "wait for job",
    shortLabel: "wait",
    explanation: "main reaches the end of the block and waits for job.",
  },
  working: {
    task: "job",
    label: 'print("working")',
    shortLabel: '"working"',
    explanation: 'job prints "working" and finishes. The nursery can close.',
    output: "working",
  },
} as const;

export const sequences = {
  inside: [events.schedule, events.done, events.wait, events.working],
  outside: [events.schedule, events.wait, events.working, events.done],
};

// Without a selected step the static diagram shows the complete output.
export function trioTrace(placement: Placement, step?: number) {
  const steps = sequences[placement];
  const current = step === undefined ? undefined : steps[step - 1];
  return {
    steps,
    current,
    nurseryEnd: steps.indexOf(events.working) + 1,
    output: steps
      .slice(0, step)
      .flatMap((event) => ("output" in event ? [event.output] : [])),
  };
}
