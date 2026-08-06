import { useMemo } from "react";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { useGetSchemesStats, useListSchemes } from "@/services/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight } from "lucide-react";

const STATES = [
  "Andhra Pradesh",
  "Bihar",
  "Gujarat",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Punjab",
  "Rajasthan",
  "Tamil Nadu",
  "Uttar Pradesh",
  "West Bengal",
] as const;

export default function StateSchemes() {
  const { t } = useTranslation();
  const { data: stats } = useGetSchemesStats();
  const { data: stateSchemes } = useListSchemes({
    isState: true,
    limit: 100,
  });

  const countsByState = useMemo(() => {
    const map = new Map<string, number>();
    for (const scheme of stateSchemes ?? []) {
      if (!scheme.state) continue;
      map.set(scheme.state, (map.get(scheme.state) ?? 0) + 1);
    }
    return map;
  }, [stateSchemes]);

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="mb-12 space-y-4 text-center">
        <h1 className="text-4xl font-bold tracking-tight">{t("state.title")}</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {t("state.subtitle")}
        </p>
        {typeof stats?.stateSchemes === "number" && (
          <p className="text-sm text-muted-foreground">
            {stats.stateSchemes} state schemes loaded · refreshed every Sunday 12:00 AM IST
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {STATES.map((state) => {
          const count = countsByState.get(state) ?? 0;
          const href = `/schemes?state=${encodeURIComponent(state)}`;

          return (
            <Link key={state} href={href} className="block group">
              <Card className="h-full border transition-colors group-hover:border-primary/40 group-hover:bg-primary/5">
                <CardContent className="p-6 flex flex-col items-center justify-center min-h-[140px] gap-3 text-center">
                  <MapPin className="w-5 h-5 text-primary" />
                  <span className="font-semibold text-base leading-snug">{state}</span>
                  {count > 0 ? (
                    <Badge variant="secondary" className="text-xs">
                      {count} schemes
                    </Badge>
                  ) : (
                    <span className="text-xs text-muted-foreground">Updating soon</span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                    Browse <ArrowRight className="w-3 h-3" />
                  </span>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <div className="mt-16 max-w-xl mx-auto p-6 bg-primary/5 rounded-xl border border-primary/10 text-center">
        <h3 className="font-bold text-lg mb-2">Weekly database refresh</h3>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Central and state scheme catalogs are synced every Sunday at 12:00 AM IST.
          New verified schemes appear here automatically after each successful sync.
        </p>
      </div>
    </div>
  );
}
