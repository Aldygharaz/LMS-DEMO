import { TRPCClientError, type TRPCLink } from "@trpc/client";
import { observable } from "@trpc/server/observable";
import type { AppRouter } from "../../server/router";
import { demoApi, schoolAuth } from "./demoApi";

const handlers: Record<string, ((input: never) => unknown) | undefined> = {
  ...demoApi,
  "auth.me": () => null,
  "schoolAuth.me": schoolAuth.me,
  "schoolAuth.login": schoolAuth.login,
  "schoolAuth.logout": schoolAuth.logout,
};

/** Pengganti server untuk demo: permintaan dijawab dari data di memori browser. */
export const mockLink: TRPCLink<AppRouter> = () => {
  return ({ op }) =>
    observable((observer) => {
      const timer = setTimeout(() => {
        try {
          const handler = handlers[op.path];
          if (!handler) throw new Error(`Belum ada data demo untuk ${op.path}.`);
          observer.next({ result: { type: "data", data: handler(op.input as never) } });
          observer.complete();
        } catch (err) {
          observer.error(TRPCClientError.from(err as Error));
        }
      }, 200);
      return () => clearTimeout(timer);
    });
};
