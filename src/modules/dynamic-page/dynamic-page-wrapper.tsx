import { useParams, useSearchParams } from "react-router-dom";
import DynamicPage from "./dynamic-page";

export default function DynamicPageWrapper() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const preview = searchParams.get("preview") === "true";
  return <DynamicPage slug={slug ?? ""} preview={preview} />;
}
