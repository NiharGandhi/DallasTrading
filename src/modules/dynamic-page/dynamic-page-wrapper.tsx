import { ReactNode } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import DynamicPage from "./dynamic-page";

interface Props {
  defaultSlug?: string;
  fallback?: ReactNode;
}

export default function DynamicPageWrapper({ defaultSlug, fallback }: Props) {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const preview = searchParams.get("preview") === "true";
  return <DynamicPage slug={defaultSlug ?? slug ?? ""} preview={preview} fallback={fallback} />;
}
