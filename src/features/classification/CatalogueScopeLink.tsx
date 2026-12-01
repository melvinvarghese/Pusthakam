import { Link } from "react-router-dom";
import type { CatalogueScope } from "@/lib/api/types";

export function CatalogueScopeLink({ kind, id, name, children = name }: CatalogueScope & {
  name: string;
  children?: React.ReactNode;
}) {
  const params = new URLSearchParams({ scope: kind, scopeId: String(id), scopeName: name });
  return <Link to={`/catalogue?${params}`} className="text-primary hover:underline focus-visible:underline">{children}</Link>;
}
