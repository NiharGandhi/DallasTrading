import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import PuckRenderer from "./PuckRenderer";
import { copyPreviewStyles, PreviewStyles } from "./LayoutPreview";
import ui from "./Pages.module.css";

// A broken custom block should never prevent opening the editor.
class PreviewBoundary extends React.Component<{children: React.ReactNode}> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? "Preview unavailable" : this.props.children; }
}

export default function PageThumbnail({ layout }: {layout: any}) {
  const host = useRef<HTMLSpanElement>(null);
  const [width, setWidth] = useState(0);
  const [visible, setVisible] = useState(false);
  const [body, setBody] = useState<HTMLElement>();
  useEffect(() => {
    const resize = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(host.current!);
    resize.observe(host.current!);
    return () => { observer.disconnect(); resize.disconnect(); };
  }, []);
  return <span ref={host} className={ui.thumbnail} aria-hidden="true">
    {!layout?.content?.length ? "Add your first section" : visible && width > 0 &&
      <PreviewBoundary>
        <iframe title="Layout thumbnail" tabIndex={-1} srcDoc="<!doctype html><html><head></head><body></body></html>"
          style={{ transform: `scale(${width / 1440})` }}
          onLoad={event => {
            const doc = event.currentTarget.contentDocument!;
            copyPreviewStyles(doc);
            doc.body.style.overflow = "hidden";
            setBody(doc.body);
          }} />
        {body?.isConnected && createPortal(<PreviewStyles body={body}><PuckRenderer data={{ ...layout, content: layout.content.slice(0, 3) }} /></PreviewStyles>, body)}
      </PreviewBoundary>}
  </span>;
}
