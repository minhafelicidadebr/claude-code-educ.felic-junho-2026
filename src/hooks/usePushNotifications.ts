import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/lib/observability/logger";

// VAPID public key — non-secret, safe to commit
const VAPID_PUBLIC_KEY = "BNbwGYj9z3a6kQqL8s6_X7L9V8mZ4y5M2q6L8s6_X7L9V8mZ4y5M2q6L8s6_X7L9V8mZ4y5M2q6L8";

function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(b64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

/**
 * usePushNotifications — Sprint 12
 * Gerencia subscription Web Push (VAPID) por dispositivo.
 */
export function usePushNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof Notification !== "undefined") setPermission(Notification.permission);
  }, []);

  const subscribe = useCallback(async (): Promise<boolean> => {
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      logger.warn("push", "unsupported");
      return false;
    }
    setLoading(true);
    try {
      const perm = await Notification.requestPermission();
      setPermission(perm);
      if (perm !== "granted") return false;

      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY).buffer as ArrayBuffer,
      });

      const json = sub.toJSON();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      await supabase.from("push_subscriptions").upsert({
        user_id: user.id,
        endpoint: json.endpoint!,
        p256dh_key: json.keys?.p256dh ?? "",
        auth_key: json.keys?.auth ?? "",
        user_agent: navigator.userAgent,
        device_label: navigator.platform,
        last_seen_at: new Date().toISOString(),
      }, { onConflict: "endpoint" });

      setSubscribed(true);
      logger.info("push", "subscribed");
      return true;
    } catch (e) {
      logger.error("push", "subscribe_failed", { error: String(e) });
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const unsubscribe = useCallback(async (): Promise<boolean> => {
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await sub.unsubscribe();
        await supabase.from("push_subscriptions")
          .update({ revoked_at: new Date().toISOString() })
          .eq("endpoint", sub.endpoint);
      }
      setSubscribed(false);
      return true;
    } catch (e) {
      logger.error("push", "unsubscribe_failed", { error: String(e) });
      return false;
    }
  }, []);

  return { permission, subscribed, loading, subscribe, unsubscribe };
}
