"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Clock,
  Plus,
  Trash2,
  Check,
  Copy,
  AlertCircle,
  Loader2,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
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

  // -------------------------------------------------------------
  // Section A: Workspace Settings State
  // -------------------------------------------------------------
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
    // Ensure current timezone is always in the list
    if (!list.includes(tenant.timezone)) {
      return [tenant.timezone, ...list];
    }
    return list;
  }, [tenant.timezone]);

  // -------------------------------------------------------------
  // Section B: Weekly Availability State
  // -------------------------------------------------------------
  // Group initial availability by dayOfWeek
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

    // Ensure sorted by start minute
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

  // Total count of configured intervals
  const totalIntervals = Object.values(availabilityByDay).reduce(
    (acc, list) => acc + list.length,
    0
  );

  // -------------------------------------------------------------
  // Handlers for Workspace Settings
  // -------------------------------------------------------------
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
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    const publicUrl = `${origin}/b/${tenant.slug}`;
    navigator.clipboard.writeText(publicUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  }

  // -------------------------------------------------------------
  // Handlers for Availability Schedule
  // -------------------------------------------------------------
  function addRangeForDay(dayOfWeek: number) {
    setAvailabilityByDay((prev) => {
      const existing = prev[dayOfWeek] || [];
      // Sensible defaults: 09:00 - 17:00 if empty, or after the latest interval
      let newStart = 540; // 09:00
      let newEnd = 1020; // 17:00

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

      return {
        ...prev,
        [dayOfWeek]: updated,
      };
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
        return {
          ...prev,
          [dayOfWeek]: updated,
        };
      });
      setAvailabilitySuccessMsg("");
      setAvailabilityErrors([]);
    } catch {
      // In-flight user typing or invalid format
    }
  }

  function applyDefaultMonFri() {
    setAvailabilityByDay({
      0: [], // Sun: closed
      1: [{ localId: `mon-${Date.now()}`, startMinute: 540, endMinute: 1020 }], // 09:00 - 17:00
      2: [{ localId: `tue-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      3: [{ localId: `wed-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      4: [{ localId: `thu-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      5: [{ localId: `fri-${Date.now()}`, startMinute: 540, endMinute: 1020 }],
      6: [], // Sat: closed
    });
    setAvailabilitySuccessMsg("");
    setAvailabilityErrors([]);
  }

  function clearAllHours() {
    setAvailabilityByDay({
      0: [],
      1: [],
      2: [],
      3: [],
      4: [],
      5: [],
      6: [],
    });
    setAvailabilitySuccessMsg("");
    setAvailabilityErrors([]);
  }

  async function handleAvailabilitySubmit(e: React.FormEvent) {
    e.preventDefault();
    setAvailabilitySaving(true);
    setAvailabilityErrors([]);
    setAvailabilitySuccessMsg("");

    // Prepare payload
    const flatRanges: {
      dayOfWeek: number;
      startMinute: number;
      endMinute: number;
    }[] = [];

    // Client-side pre-validation
    const clientErrors: string[] = [];
    Object.entries(availabilityByDay).forEach(([dayStr, ranges]) => {
      const day = Number(dayStr);
      const dayName = WEEKDAYS.find((w) => w.dayOfWeek === day)?.name || `Day ${day}`;

      // Check each range
      for (const r of ranges) {
        if (r.endMinute <= r.startMinute) {
          clientErrors.push(
            `${dayName}: End time (${minutesToHhmm(r.endMinute)}) must be after start time (${minutesToHhmm(r.startMinute)}).`
          );
        }
      }

      // Check overlaps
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
      const result = await saveAvailabilityAction({
        ranges: flatRanges,
      });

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
    <div className="mx-auto max-w-4xl space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Manage your workspace configuration and weekly working hours.
        </p>
      </div>

      {/* --------------------------------------------------------- */}
      {/* SECTION 1: WORKSPACE SETTINGS */}
      {/* --------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="text-primary size-5" />
            <CardTitle>Workspace Settings</CardTitle>
          </div>
          <CardDescription>
            Update your business name and regional timezone. The public URL slug
            is permanent.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isOwner && (
            <div className="bg-muted/60 border-border mb-6 flex items-start gap-3 rounded-lg border p-3.5 text-xs text-muted-foreground">
              <ShieldAlert className="size-4 shrink-0 text-amber-500" />
              <span>
                You are currently signed in with the <strong>STAFF</strong> role.
                Workspace details can only be edited by the workspace owner.
              </span>
            </div>
          )}

          {workspaceSuccessMsg && (
            <div className="bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 mb-6 flex items-center gap-2 rounded-lg border p-3 text-sm">
              <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span>{workspaceSuccessMsg}</span>
            </div>
          )}

          {workspaceErrors.general && (
            <div className="bg-destructive/10 border-destructive/20 text-destructive mb-6 flex items-center gap-2 rounded-lg border p-3 text-sm">
              <AlertCircle className="size-4" />
              <span>{workspaceErrors.general.join(" ")}</span>
            </div>
          )}

          <form onSubmit={handleWorkspaceSubmit} className="space-y-5">
            {/* Business Name */}
            <div className="space-y-2">
              <Label htmlFor="workspace-name">Business Name</Label>
              <Input
                id="workspace-name"
                name="name"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                disabled={!isOwner || workspaceSaving}
                placeholder="e.g. Acme Hair Studio"
                required
                maxLength={100}
              />
              {workspaceErrors.name && (
                <p className="text-destructive text-xs">
                  {workspaceErrors.name.join(", ")}
                </p>
              )}
            </div>

            {/* Read-Only Slug */}
            <div className="space-y-2">
              <Label htmlFor="workspace-slug">Public Booking Page URL</Label>
              <div className="flex items-center gap-2">
                <div className="bg-muted text-muted-foreground flex h-9 flex-1 items-center rounded-md border px-3 text-sm font-mono">
                  <span>/b/</span>
                  <span className="font-semibold text-foreground">
                    {tenant.slug}
                  </span>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopySlug}
                  className="gap-1.5"
                >
                  {copiedLink ? (
                    <>
                      <Check className="size-3.5 text-emerald-600" />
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
              <p className="text-muted-foreground text-xs">
                The workspace slug is permanent to ensure client links and bookmarks
                never break.
              </p>
            </div>

            {/* Timezone */}
            <div className="space-y-2">
              <Label htmlFor="workspace-timezone">Business Timezone</Label>
              <div className="relative">
                <select
                  id="workspace-timezone"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  disabled={!isOwner || workspaceSaving}
                  className="border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-9 w-full rounded-md border px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 disabled:cursor-not-allowed disabled:opacity-50"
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
              </div>
              {workspaceErrors.timezone && (
                <p className="text-destructive text-xs">
                  {workspaceErrors.timezone.join(", ")}
                </p>
              )}
              <p className="text-muted-foreground text-xs">
                All customer booking slots and notifications are scheduled relative
                to this timezone.
              </p>
            </div>

            {isOwner && (
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={workspaceSaving}
                  className="gap-2"
                >
                  {workspaceSaving && <Loader2 className="size-4 animate-spin" />}
                  Save Workspace Settings
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* --------------------------------------------------------- */}
      {/* SECTION 2: WEEKLY AVAILABILITY */}
      {/* --------------------------------------------------------- */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Clock className="text-primary size-5" />
                <CardTitle>Weekly Working Hours</CardTitle>
              </div>
              <CardDescription>
                Set recurring hours when customers can book appointments with you.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={applyDefaultMonFri}
                className="gap-1.5 text-xs"
              >
                <Sparkles className="size-3.5 text-amber-500" />
                Standard Mon–Fri
              </Button>
              {totalIntervals > 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearAllHours}
                  className="text-muted-foreground hover:text-destructive text-xs"
                >
                  Clear all
                </Button>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* New workspace hint banner */}
          {totalIntervals === 0 && (
            <div className="bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200 flex flex-col gap-3 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <AlertCircle className="size-5 shrink-0 text-amber-600 dark:text-amber-400" />
                <div>
                  <p className="font-semibold text-sm">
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
                className="border-amber-500/40 text-xs font-semibold hover:bg-amber-500/10"
              >
                Apply Mon–Fri 9am–5pm
              </Button>
            </div>
          )}

          {availabilitySuccessMsg && (
            <div className="bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-300 flex items-center gap-2 rounded-lg border p-3 text-sm">
              <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
              <span>{availabilitySuccessMsg}</span>
            </div>
          )}

          {availabilityErrors.length > 0 && (
            <div className="bg-destructive/10 border-destructive/20 text-destructive space-y-1 rounded-lg border p-3 text-sm">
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
            <div className="divide-border divide-y rounded-lg border">
              {WEEKDAYS.map(({ dayOfWeek, name }) => {
                const ranges = availabilityByDay[dayOfWeek] || [];
                const isClosed = ranges.length === 0;

                return (
                  <div
                    key={dayOfWeek}
                    className="flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-start sm:justify-between"
                  >
                    {/* Day Label & Status */}
                    <div className="flex items-center gap-3 sm:w-36 sm:pt-1.5">
                      <span className="font-semibold text-sm">{name}</span>
                      {isClosed ? (
                        <span className="bg-muted text-muted-foreground rounded px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider">
                          Closed
                        </span>
                      ) : (
                        <span className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 rounded px-1.5 py-0.5 text-[11px] font-medium uppercase tracking-wider">
                          Open
                        </span>
                      )}
                    </div>

                    {/* Intervals list */}
                    <div className="flex flex-1 flex-col gap-2.5">
                      {isClosed ? (
                        <div className="text-muted-foreground flex items-center text-xs italic">
                          <span>No working hours scheduled</span>
                        </div>
                      ) : (
                        ranges.map((range) => {
                          const isInvalidRange =
                            range.endMinute <= range.startMinute;

                          return (
                            <div
                              key={range.localId}
                              className="flex flex-wrap items-center gap-2 sm:gap-3"
                            >
                              {/* Start Time */}
                              <div className="flex items-center gap-1.5">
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
                                  className="h-8 w-28 text-xs font-mono"
                                  aria-label={`${name} start time`}
                                />
                                <span className="text-muted-foreground text-xs">
                                  to
                                </span>
                              </div>

                              {/* End Time */}
                              <div className="flex items-center gap-1.5">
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
                                  className={`h-8 w-28 text-xs font-mono ${
                                    isInvalidRange ? "border-destructive" : ""
                                  }`}
                                  aria-label={`${name} end time`}
                                />
                              </div>

                              {/* Human Friendly Duration Badge */}
                              <span className="text-muted-foreground hidden text-[11px] md:inline-block">
                                ({formatMinutesTo12h(range.startMinute)} –{" "}
                                {formatMinutesTo12h(range.endMinute)})
                              </span>

                              {/* Delete button */}
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  removeRange(dayOfWeek, range.localId)
                                }
                                className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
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

                    {/* Add Interval Button */}
                    <div className="sm:pt-0.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addRangeForDay(dayOfWeek)}
                        className="h-8 gap-1 text-xs"
                      >
                        <Plus className="size-3" />
                        <span>Add hours</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={availabilitySaving}
                className="gap-2"
              >
                {availabilitySaving && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                Save Weekly Availability
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
