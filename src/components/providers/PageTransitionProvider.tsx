"use client";

import {
  createContext,
  Suspense,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { transitionDestination } from "@/lib/page-transition";

type NavigationOptions = Parameters<ReturnType<typeof useRouter>["push"]>[1] & {
  replace?: boolean;
};

type Controller = {
  request: (href: string, options?: NavigationOptions) => boolean;
  commit: (pathname: string) => void;
  settled?: () => void;
};

const NavigationContext = createContext<Controller | null>(null);
export function usePageTransition() {
  return useContext(NavigationContext);
}

const FADE_DURATION = 420;
const MOVE_DURATION = 480;
const EASING = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const MOTION_SELECTOR = "[data-page-transition-motion], h1, h2, p, img, video";

function contentRoot(): HTMLElement {
  // An explicitly marked region wins. Otherwise select a visible main.
  const roots = Array.from(
    document.querySelectorAll<HTMLElement>(
      "[data-page-content], main, [role='main'], #main-content",
    ),
  );
  const visible = roots.filter((el) => el.getClientRects().length > 0);
  return (
    visible.find((el) => el.hasAttribute("data-page-content")) ??
    visible[0] ??
    document.body
  );
}

function visibleMotionTargets(root: HTMLElement): HTMLElement[] {
  const candidates = Array.from(
    root.querySelectorAll<HTMLElement>(MOTION_SELECTOR),
  );
  const targets: HTMLElement[] = [];
  for (const el of candidates) {
    if (targets.length >= 12) break;
    if (
      el.closest("nav, footer, [data-no-page-transition], [data-page-curtain]")
    )
      continue;
    if (root === document.body && el.closest("header, [role='banner']"))
      continue;
    if (targets.some((parent) => parent.contains(el))) continue;
    const rect = el.getBoundingClientRect();
    if (
      rect.width < 12 ||
      rect.height < 8 ||
      rect.bottom <= 0 ||
      rect.top >= window.innerHeight
    )
      continue;
    const style = getComputedStyle(el);
    if (
      style.visibility !== "visible" ||
      style.display === "none" ||
      style.position === "fixed" ||
      style.position === "sticky"
    )
      continue;
    // Animate leaves by default, never a sticky scene or a whole page wrapper.
    // Explicit opt-in elements should also be small, non-sticky content groups.
    targets.push(el);
  }
  return targets;
}

function RouteCommit({ onCommit }: { onCommit: (pathname: string) => void }) {
  const pathname = usePathname();
  useLayoutEffect(() => {
    if (pathname == null) return;
    const frame = requestAnimationFrame(() => onCommit(pathname));
    return () => cancelAnimationFrame(frame);
  }, [pathname, onCommit]);
  return null;
}

/** No wrapper, overlay, delayed navigation, scroll lock or Lenis lifecycle events. */
export default function PageTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const previousPath = useRef<string | null>(null);
  const animationsRef = useRef<Animation[]>([]);

  const cancelAnimation = useCallback(() => {
    animationsRef.current.forEach((animation) => animation.cancel());
    animationsRef.current = [];
  }, []);

  const request = useCallback(
    (href: string, options?: NavigationOptions): boolean => {
      const destination = transitionDestination(href, window.location.href);
      // Same-page filters, anchors, downloads and external links remain native.
      if (!destination) return false;

      const url = destination.pathname + destination.search + destination.hash;
      const { replace, ...rest } = options ?? {};

      // Do not wait for an animation or prefetch before routing.
      if (replace) router.replace(url, rest);
      else router.push(url, rest);
      return true;
    },
    [router],
  );

  const commit = useCallback(
    (pathname: string) => {
      const previous = previousPath.current;
      previousPath.current = pathname;
      if (previous === pathname) return;
      if (previous === null && (pathname === "/admin" || pathname.startsWith("/admin/"))) return;

      cancelAnimation();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (document.querySelector("[data-startup-screen]")) return;

      const target = contentRoot();
      if (typeof target.animate !== "function") return;

      // Read geometry before starting animations. No wrapping or transforming main/body.
      const motionTargets = visibleMotionTargets(target);
      const baseOpacity = Number.parseFloat(getComputedStyle(target).opacity);

      const play = (
        element: HTMLElement,
        frames: Keyframe[],
        timing: KeyframeAnimationOptions,
      ) => {
        try {
          const animation = element.animate(frames, {
            fill: "none",
            ...timing,
          });
          animationsRef.current.push(animation);
          animation.onfinish = () => {
            animationsRef.current = animationsRef.current.filter(
              (item) => item !== animation,
            );
          };
        } catch {
          // Failure of a visual effect must never block navigation.
        }
      };

      if (Number.isFinite(baseOpacity) && baseOpacity > 0) {
        play(
          target,
          [{ opacity: baseOpacity * 0.38 }, { opacity: baseOpacity }],
          { duration: FADE_DURATION, easing: EASING },
        );
      }

      // Individual translate composes with the existing transform (GSAP/Framer).
      // Only visible content is moved, so sticky/fixed parent geometry is untouched.
      if (CSS.supports("translate", "0px 16px")) {
        motionTargets.forEach((element) => {
          play(element, [{ translate: "0px 16px" }, { translate: "0px 0px" }], {
            duration: MOVE_DURATION,
            easing: EASING,
            composite: "add",
          });
        });
      }
    },
    [cancelAnimation],
  );

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference = () => {
      if (preference.matches) cancelAnimation();
    };
    preference.addEventListener("change", onPreference);
    return () => {
      cancelAnimation();
      preference.removeEventListener("change", onPreference);
    };
  }, [cancelAnimation]);

  const navigation = useMemo(() => ({ request, commit }), [request, commit]);

  return (
    <NavigationContext.Provider value={navigation}>
      {children}
      <Suspense fallback={null}>
        <RouteCommit onCommit={commit} />
      </Suspense>
    </NavigationContext.Provider>
  );
}
