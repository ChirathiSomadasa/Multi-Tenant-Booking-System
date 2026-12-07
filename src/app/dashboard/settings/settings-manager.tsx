"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash2,
  Check,
  Copy,
  AlertCircle,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  updateWorkspaceAction,
  saveAvailabilityAction,
} from "@/app/actions/settings";
import {
  hhmmToMinutes,
  minutesToHhmm,
  formatMinutesTo12h,
} from "@/lib/time";
import { POPULAR_TIMEZONES, getAllTimezones } from "@/lib/timezones";

interface SettingsManagerProps {
  tenant: {
    id: string;
    name: string;
    slug: string;
    timezone: string;
  };
  initialAvailabilities: {
    id: string;
    dayOfWeek: number;
    startMinute: number;
    endMinute: number;
  }[];
  isOwner: boolean;
}

const WEEKDAYS = [
  { dayOfWeek: 1, name: "Monday", shortName: "Mon" },
  { dayOfWeek: 2, name: "Tuesday", shortName: "Tue" },
  { dayOfWeek: 3, name: "Wednesday", shortName: "Wed" },
  { dayOfWeek: 4, name: "Thursday", shortName: "Thu" },
  { dayOfWeek: 5, name: "Friday", shortName: "Fri" },
  { dayOfWeek: 6, name: "Saturday", shortName: "Sat" },
  { dayOfWeek: 0, name: "Sunday", shortName: "Sun" },
] as const;

interface DayRange {
  localId: string;
  startMinute: number;
  endMinute: number;
}

export function SettingsManager({
  tenant,
  initialAvailabilities,
  isOwner,
}: SettingsManagerProps) {
  const router = useRouter();

  // Section A: Workspace Settings State
  const [workspaceName, setWorkspaceName] = React.useState(tenant.name);
  const [timezone, setTimezone] = React.useState(tenant.timezone);
  const [copiedLink, setCopiedLink] = React.useState(false);

  const [workspaceErrors, setWorkspaceErrors] = React.useState<{
    name?: string[];
    timezone?: string[];
    general?: string[];
  }>({});
  const [workspaceSaving, setWorkspaceSaving] = React.useState(false);
  const [workspaceSuccessMsg, setWorkspaceSuccessMsg] = React.useState("");

  const allTimezones = React.useMemo(() => {
    const list = getAllTimezones();
    if (!list.includes(tenant.timezone)) {
      return [tenant.timezone, ...list];
    }
    return list;
  }, [tenant.timezone]);

  // Section B: Weekly Availability State
  const initialByDay = React.useMemo(() => {
    const grouped: Record<number, DayRange[]> = {
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    };

    initialAvailabilities.forEach((item, idx) => {
      if (grouped[item.dayOfWeek]) {
        grouped[item.dayOfWeek].push({
          localId: item.id || `init-${item.dayOfWeek}-${idx}`,
          startMinute: item.startMinute,
          endMinute: item.endMinute,
        });
      }
    });

    Object.keys(grouped).forEach((dayKey) => {
      const d = Number(dayKey);
      grouped[d].sort((a, b) => a.startMinute - b.startMinute);
    });

    return grouped;
  }, [initialAvailabilities]);

  const [availabilityByDay, setAvailabilityByDay] =
    React.useState<Record<number, DayRange[]>>(initialByDay);

  const [availabilitySaving, setAvailabilitySaving] = React.useState(false);
  const [availabilityErrors, setAvailabilityErrors] = React.useState<string[]>(
    []
  );
  const [availabilitySuccessMsg, setAvailabilitySuccessMsg] =
    React.useState("");

  const totalIntervals = Object.values(availabilityByDay).reduce(
    (acc, list) => acc + list.length,
    0
  );

  async function handleWorkspaceSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isOwner) return;

    setWorkspaceSaving(true);
    setWorkspaceErrors({});
    setWorkspaceSuccessMsg("");

    try {
      const result = await updateWorkspaceAction({
        name: workspaceName,
        timezone,
      });

      if (!result.success && result.errors) {
        setWorkspaceErrors(result.errors);
      } else {
        setWorkspaceSuccessMsg("Workspace settings updated successfully.");
        router.refresh();
      }
    } catch {
      setWorkspaceErrors({
        general: ["An unexpected error occurred. Please try again."],
      });
    } finally {
      setWorkspaceSaving(false);
    }
  }

  function handleCopySlug() {
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const publicUrl = `${origin}/b/${tenant.slug}`;
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  }

  function addRangeForDay(dayOfWeek: number) {
    setAvailabilityByDay((prev) => {
      const existing = prev[dayOfWeek] || [];
      let newStart = 540;
      let newEnd = 1020;

      if (existing.length > 0) {
        const last = existing[existing.length - 1];
        if (last.endMinute < 1380) {
          newStart = Math.min(last.endMinute + 60, 1380);
          newEnd = Math.min(newStart + 120, 1440);
        }
      }

      const updated = [
        ...existing,
        {
          localId: `range-${Date.now()}-${Math.random()}`,
          startMinute: newStart,
          endMinute: newEnd,
        },
      ];
      updated.sort((a, b) => a.startMinute - b.startMinute);

      return { ...prev, [dayOfWeek]: updated };
    });
    setAvailabilitySuccessMsg("");
    setAvailabilityErrors([]);
  }

  function removeRange(dayOfWeek: number, localId: string) {
    setAvailabilityByDay((prev) => ({
      ...prev,
      [dayOfWeek]: (prev[dayOfWeek] || []).filter((r) => r.localId !== localId),
    }));
    setAvailabilitySuccessMsg("");
    setAvailabilityErrors([]);
  }

  function updateRangeTime(
    dayOfWeek: number,
    localId: string,
    field: "startMinute" | "endMinute",
    timeStr: string
  ) {
    try {
      const minutes = hhmmToMinutes(timeStr);
      setAvailabilityByDay((prev) => {
        const currentList = prev[dayOfWeek] || [];
        const updated = currentList.map((r) => {
          if (r.localId === localId) {
            return { ...r, [field]: minutes };
          }
          return r;
        });
        return { ...prev, [dayOfWeek]: updated };
      });
      setAvailabilitySuccessMsg("");
      setAvailabilityErrors([]);
    } catch {
      // In-flight user typing
    }
  }

  function applyDefaultMonFri() {
    setAvailabilityByDay({
      0: [],
      1: [{ localId: `mon-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      2: [{ localId: `tue-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      3: [{ localId: `wed-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      4: [{ localId: `thu-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      5: [{ localId: `fri-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      6: [],
    });
    setAvailabilitySuccessMsg("");
    setAvailabilityErrors([]);
  }

  function clearAllHours() {
    setAvailabilityByDay({ 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] });
    setAvailabilitySuccessMsg("");
    setAvailabilityErrors([]);
  }

  async function handleAvailabilitySubmit(e: React.FormEvent) {
    e.preventDefault();
    setAvailabilitySaving(true);
    setAvailabilityErrors([]);
    setAvailabilitySuccessMsg("");

    const flatRanges: {
      dayOfWeek: number;
      startMinute: number;
      endMinute: number;
    }[] = [];

    const clientErrors: string[] = [];
    Object.entries(availabilityByDay).forEach(([dayStr, ranges]) => {
      const day = Number(dayStr);
      const dayName =
        WEEKDAYS.find((w) => w.dayOfWeek === day)?.name || `Day ${day}`;

      for (const r of ranges) {
        if (r.endMinute <= r.startMinute) {
          clientErrors.push(
            `${dayName}: End time (${minutesToHhmm(r.endMinute)}) must be after start time (${minutesToHhmm(r.startMinute)}).`
          );
        }
      }

      const sorted = [...ranges].sort((a, b) => a.startMinute - b.startMinute);
      for (let i = 0; i < sorted.length - 1; i++) {
        if (sorted[i].endMinute > sorted[i + 1].startMinute) {
          clientErrors.push(
            `${dayName}: Overlapping time ranges detected (${minutesToHhmm(
              sorted[i].startMinute
            )}-${minutesToHhmm(sorted[i].endMinute)} and ${minutesToHhmm(
              sorted[i + 1].startMinute
            )}-${minutesToHhmm(sorted[i + 1].endMinute)}).`
          );
        }
      }

      sorted.forEach((r) => {
        flatRanges.push({
          dayOfWeek: day,
          startMinute: r.startMinute,
          endMinute: r.endMinute,
        });
      });
    });

    if (clientErrors.length > 0) {
      setAvailabilityErrors(clientErrors);
      setAvailabilitySaving(false);
      return;
    }

    try {
      const result = await saveAvailabilityAction({ ranges: flatRanges });

      if (!result.success) {
        if (result.errors?.ranges) {
          setAvailabilityErrors(result.errors.ranges);
        } else if (result.errors?.general) {
          setAvailabilityErrors(result.errors.general);
        } else {
          setAvailabilityErrors(["Failed to save weekly availability."]);
        }
      } else {
        setAvailabilitySuccessMsg("Weekly availability saved successfully.");
        router.refresh();
      }
    } catch {
      setAvailabilityErrors([
        "An unexpected error occurred while saving hours. Please try again.",
      ]);
    } finally {
      setAvailabilitySaving(false);
    }
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-foreground text-2xl font-semibold tracking-tight sm:text-3xl">
          Settings
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage your workspace details, booking link, and weekly availability.
        </p>
      </div>

      {/* SECTION 1: WORKSPACE SETTINGS (2-Column Settings Layout) */}
      <section className="border-border grid gap-8 border-t pt-8 lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-4">
          <h2 className="text-foreground text-base font-semibold tracking-tight">
            Workspace Details
          </h2>
          <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
            Update your business name and operating timezone. Your public
            booking slug is permanent so client links never break.
          </p>
        </div>

        <div className="border-border bg-card rounded-2xl border p-6 shadow-2xs lg:col-span-8">
          {!isOwner && (
            <div className="border-border bg-muted/60 text-muted-foreground mb-6 flex items-start gap-3 rounded-xl border p-3.5 text-xs">
              <ShieldAlert className="size-4 shrink-0 text-amber-600" />
              <span>
                You are signed in with the <strong>STAFF</strong> role.
                Workspace details can only be edited by the workspace owner.
              </span>
            </div>
          )}

          {workspaceSuccessMsg && (
            <div className="border-primary/30 bg-accent text-accent-foreground mb-6 flex items-center gap-2 rounded-xl border p-3 text-sm">
              <Check className="text-primary size-4" />
              <span>{workspaceSuccessMsg}</span>
            </div>
          )}

          {workspaceErrors.general && (
            <div className="border-destructive/20 bg-destructive/10 text-destructive mb-6 flex items-center gap-2 rounded-xl border p-3 text-sm">
              <AlertCircle className="size-4" />
              <span>{workspaceErrors.general.join(" ")}</span>
            </div>
          )}

          <form onSubmit={handleWorkspaceSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="workspace-name">Business Name</Label>
              <Input
                id="workspace-name"
                name="name"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                disabled={!isOwner || workspaceSaving}
                placeholder="e.g. Acme Hair Studio"
                className="rounded-xl"
                required
                maxLength={100}
              />
              {workspaceErrors.name && (
                <p className="text-destructive text-xs">
                  {workspaceErrors.name.join(", ")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="workspace-slug">Public Booking Page URL</Label>
              <div className="flex items-center gap-2">
                <div className="border-border bg-muted text-muted-foreground flex h-9 flex-1 items-center rounded-xl border px-3 font-mono text-sm">
                  <span>/b/</span>
                  <span className="text-foreground font-semibold">
                    {tenant.slug}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopySlug}
                  className="h-9 gap-1.5 rounded-xl"
                >
                  {copiedLink ? (
                    <>
                      <Check className="text-primary size-3.5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="size-3.5" />
                      <span>Copy link</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workspace-timezone">Business Timezone</Label>
              <select
                id="workspace-timezone"
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                disabled={!isOwner || workspaceSaving}
                className="border-input bg-background focus-visible:ring-ring flex h-9 w-full rounded-xl border px-3 py-1 text-sm transition-colors focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
              >
                <optgroup label="Popular Timezones">
                  {POPULAR_TIMEZONES.map((tz) => (
                    <option key={tz.value} value={tz.value}>
                      {tz.label}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="All Supported Timezones">
                  {allTimezones.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </optgroup>
              </select>
              {workspaceErrors.timezone && (
                <p className="text-destructive text-xs">
                  {workspaceErrors.timezone.join(", ")}
                </p>
              )}
            </div>

            {isOwner && (
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={workspaceSaving}
                  className="gap-2 rounded-xl font-semibold"
                >
                  {workspaceSaving && (
                    <Loader2 className="size-4 animate-spin" />
                  )}
                  Save Workspace Settings
                </Button>
              </div>
            )}
          </form>
        </div>
      </section>

      {/* SECTION 2: WEEKLY AVAILABILITY (Full-Width Schedule Layout) */}
      <section className="border-border space-y-5 border-t pt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <h2 className="text-foreground text-base font-semibold tracking-tight">
              Weekly Working Hours
            </h2>
            <p className="text-muted-foreground text-xs leading-relaxed sm:text-sm">
              Define recurring hours when customers can book appointments with
              you.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={applyDefaultMonFri}
              className="rounded-xl text-xs"
            >
              Standard Mon–Fri
            </Button>
            {totalIntervals > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearAllHours}
                className="text-muted-foreground hover:text-destructive rounded-xl text-xs"
              >
                Clear all
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {totalIntervals === 0 && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between dark:text-amber-200">
              <div className="flex items-center gap-3">
                <AlertCircle className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="text-sm font-semibold">
                    Set your hours so customers can book
                  </p>
                  <p className="text-muted-foreground text-xs">
                    Your public booking page will not show open slots until
                    working hours are added.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={applyDefaultMonFri}
                className="rounded-xl border-amber-500/40 text-xs font-semibold hover:bg-amber-500/10"
              >
                Apply Mon–Fri 9am–5pm
              </Button>
            </div>
          )}

          {availabilitySuccessMsg && (
            <div className="border-primary/30 bg-accent text-accent-foreground flex items-center gap-2 rounded-xl border p-3 text-sm">
              <Check className="text-primary size-4" />
              <span>{availabilitySuccessMsg}</span>
            </div>
          )}

          {availabilityErrors.length > 0 && (
            <div className="border-destructive/20 bg-destructive/10 text-destructive space-y-1 rounded-xl border p-3 text-sm">
              <div className="flex items-center gap-2 font-medium">
                <AlertCircle className="size-4" />
                <span>Please correct the following errors:</span>
              </div>
              <ul className="list-disc pl-6 text-xs">
                {availabilityErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleAvailabilitySubmit} className="space-y-4">
            <div className="border-border bg-card divide-border divide-y overflow-hidden rounded-2xl border shadow-2xs">
              {WEEKDAYS.map(({ dayOfWeek, name }) => {
                const ranges = availabilityByDay[dayOfWeek] || [];
                const isClosed = ranges.length === 0;

                return (
                  <div
                    key={dayOfWeek}
                    className="flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex items-center gap-3 sm:w-36 sm:pt-1.5">
                      <span className="text-sm font-semibold">{name}</span>
                      {isClosed ? (
                        <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                          Closed
                        </span>
                      ) : (
                        <span className="bg-accent text-accent-foreground rounded-full px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                          Open
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col gap-2.5">
                      {isClosed ? (
                        <div className="text-muted-foreground flex items-center text-xs sm:pt-1.5">
                          <span>No working hours scheduled</span>
                        </div>
                      ) : (
                        ranges.map((range) => {
                          const isInvalidRange =
                            range.endMinute <= range.startMinute;

                          return (
                            <div
                              key={range.localId}
                              className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap"
                            >
                              <div className="flex items-center gap-2">
                                <Input
                                  type="time"
                                  value={minutesToHhmm(range.startMinute)}
                                  onChange={(e) =>
                                    updateRangeTime(
                                      dayOfWeek,
                                      range.localId,
                                      "startMinute",
                                      e.target.value
                                    )
                                  }
                                  className="h-9 w-36 shrink-0 rounded-lg font-mono text-xs"
                                  aria-label={`${name} start time`}
                                />
                                <span className="text-muted-foreground text-xs">
                                  to
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Input
                                  type="time"
                                  value={minutesToHhmm(range.endMinute)}
                                  onChange={(e) =>
                                    updateRangeTime(
                                      dayOfWeek,
                                      range.localId,
                                      "endMinute",
                                      e.target.value
                                    )
                                  }
                                  className={`h-9 w-36 shrink-0 rounded-lg font-mono text-xs ${
                                    isInvalidRange ? "border-destructive" : ""
                                  }`}
                                  aria-label={`${name} end time`}
                                />
                              </div>

                              <span className="text-muted-foreground hidden shrink-0 text-xs lg:inline-block">
                                ({formatMinutesTo12h(range.startMinute)} –{" "}
                                {formatMinutesTo12h(range.endMinute)})
                              </span>

                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  removeRange(dayOfWeek, range.localId)
                                }
                                className="text-muted-foreground hover:text-destructive h-8 w-8 shrink-0 rounded-lg p-0"
                                aria-label={`Remove interval for ${name}`}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>

                              {isInvalidRange && (
                                <p className="text-destructive w-full text-xs">
                                  End time must be after start time
                                </p>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="sm:pt-0.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addRangeForDay(dayOfWeek)}
                        className="h-8 gap-1 rounded-lg text-xs"
                      >
                        <Plus className="size-3" />
                        <span>Add hours</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <Button
                type="submit"
                disabled={availabilitySaving}
                className="gap-2 rounded-xl font-semibold"
              >
                {availabilitySaving && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                Save Weekly Availability
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
