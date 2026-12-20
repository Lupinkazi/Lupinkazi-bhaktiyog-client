import { useEffect } from "react";
import { useRouter } from "next/navigation";

// One subscription per public layout. The router owns cancellation and RSC merging.
export function useContentSync(path: string) {
  const router = useRouter();
  useEffect(() => {
    let last = Date.now();
    let dirty = false;
    function refresh() {
      if (document.hidden || (!dirty && Date.now() - last < 60000)) return;
      dirty = false;
      last = Date.now();
      router.refresh();
    }
    function resolveAnchor() {
      if (path !== "/programs") return;
      const id = /^#program-([a-z0-9-]{1,100})$/.exec(location.hash)?.[1];
      if (!id) return;
      const element = document.getElementById("program-" + id);
      if (element) element.scrollIntoView();
      else if (new URLSearchParams(location.search).get("program") !== id) {
        const url = new URL(location.href);
        url.searchParams.set("program", id);
        location.replace(url.href);
      }
    }
    resolveAnchor();
    const channel =
      typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel("bhaktiyog-admin-updates");
    if (channel)
      channel.onmessage = ({ data }) => {
        if (data?.type !== "content-updated" || (data.section !== "programs" && path !== "/" + data.section))
          return;
        dirty = true;
        refresh();
      };
    const timer = setInterval(refresh, 90000);
    window.addEventListener("hashchange", resolveAnchor);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      channel?.close();
      window.removeEventListener("hashchange", resolveAnchor);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [path, router]);
}
