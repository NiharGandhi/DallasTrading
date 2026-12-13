import React from "react";
import { Render } from "@measured/puck";
import "@measured/puck/puck.css";
import { puckConfig } from "./puck.config";

interface PuckRendererProps {
  data: any;
}

/**
 * Renders a page built with the Puck visual editor.
 * Used by dynamic-page-wrapper.tsx when a page has puckLayout data.
 */
export default function PuckRenderer({ data }: PuckRendererProps) {
  if (!data) return null;
  return <Render config={puckConfig} data={data} />;
}
