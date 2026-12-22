import { useEffect, useState } from "react";
import { isToken } from "./game";

export function useRevelations(
  organizerToken: string | undefined,
  total: number,
) {
  const [statuses, setStatuses] = useState<Set<string>>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!isToken(organizerToken)) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    let loading = false;
    let complete = false;
    async function refresh() {
      clearTimeout(timer);
      if (loading || document.hidden || complete) return;
      loading = true;
      try {
        const response = await fetch("/api/draws/status", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ organizerToken }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error();
        const values: string[] = await response.json();
        complete = values.length === total;
        setStatuses(new Set(values));
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        loading = false;
        if (!controller.signal.aborted && !complete && !document.hidden)
          timer = setTimeout(refresh, 5000);
      }
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [organizerToken, total]);
  return { statuses, failed };
}

export function useRecordReveal(token: string | undefined, visible: boolean) {
  const [recorded, setRecorded] = useState(false);
  useEffect(() => {
    if (!visible || recorded || !isToken(token)) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function record() {
      try {
        const response = await fetch("/api/invitations", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
          keepalive: true,
        });
        if (!response.ok) throw new Error();
        setRecorded(true);
      } catch {
        if (!stopped) timer = setTimeout(record, 5000);
      }
    }
    record();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [token, visible, recorded]);
}
