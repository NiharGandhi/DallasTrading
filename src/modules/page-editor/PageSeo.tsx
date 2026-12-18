import React, { useEffect, useRef, useState } from "react";
import { STRAPI_URL } from "../../services/strapiService";

export type PageSeoValues = Record<string, string | boolean | number | null>;
const labels = {
  seoTitle: "SEO title", seoDescription: "Meta description", seoKeywords: "Keywords",
  seoCanonical: "Canonical URL (HTTPS)", seoSocialTitle: "Sharing title",
  seoSocialDescription: "Sharing description"
};
const checks = {
  seoNoindex: "Exclude from search results and sitemap",
  seoNofollow: "Ask crawlers not to follow links",
  seoDisableSchema: "Disable automatic structured data"
};

type Props = {
  value: PageSeoValues; title: string; slug: string; token: string;
  apply: (patch: PageSeoValues) => void; close: () => void;
};
export default function PageSeo({value,title,slug,token,apply,close}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [changes,setChanges] = useState<PageSeoValues>({});
  const [media,setMedia] = useState<Array<{id:number;filename:string}>>([]);
  const [query,setQuery] = useState("");
  const [error,setError] = useState(false);
  const values = {...value,...changes};
  const set = (key:string,v:PageSeoValues[string]) => setChanges(prev=>({...prev,[key]:v}));
  useEffect(()=>{ dialog.current?.showModal(); },[]);
  useEffect(()=>{
    const controller = new AbortController();
    const timer = setTimeout(()=>{
      fetch(STRAPI_URL+"/api/media?limit=30&where[mimeType][like]=image&where[filename][like]="+encodeURIComponent(query),
        {signal:controller.signal,headers:{Authorization:"JWT "+token}})
        .then(r=>{if (!r.ok) throw Error(); return r.json();})
        .then(data=>{setMedia(data.docs);setError(false);})
        .catch(()=>{if (!controller.signal.aborted) setError(true);});
    },250);
    return ()=>{clearTimeout(timer);controller.abort();};
  },[query,token]);

  const canonical = String(values.seoCanonical || "");
  const invalid = (() => {
    if (!canonical) return false;
    try {
      const url = new URL(canonical);
      return !/^https:\/\/[^/]/i.test(canonical) || /[\s\\#]/.test(canonical) || !!url.username || !!url.password;
    } catch { return true; }
  })();
  return <dialog ref={dialog} onCancel={close} aria-labelledby="seo-heading"
    style={{width:"min(540px,90vw)",maxHeight:"85vh",border:0,borderRadius:14,padding:24,color:"#16324b",background:"white"}}>
    <form style={{display:"grid",gap:12,fontSize:14}} onSubmit={e=>{e.preventDefault();apply(changes);close();}}>
      <h2 id="seo-heading">SEO and sharing</h2>
      <p>Leave fields blank for automatic defaults. Apply changes here, then publish the page to save them.</p>
      <div style={{overflowWrap:"anywhere",padding:14,background:"#f2f6fa"}}>
        <small>Approximate search preview</small>
        <div>{values.seoCanonical || "https://www.dallastrading.net/"+(slug==="home"?"":slug)}</div>
        <strong style={{color:"#174ea6",fontSize:19}}>{values.seoTitle || title}</strong>
        <div>{values.seoDescription || "Uses the page introduction or website description."}</div>
      </div>
      {Object.entries(labels).map(([key,label])=>{
        const text=String(values[key] || "");
        const props={value:text,style:{padding:9,border:"1px solid #9aaaba",borderRadius:5},
          onChange:(e:React.ChangeEvent<HTMLInputElement|HTMLTextAreaElement>)=>set(key,e.target.value)};
        return <label key={key} style={{display:"grid",gap:4}}>{label}
          {key.endsWith("Description") ? <textarea {...props} rows={3}/> :
            <input {...props} type={key==="seoCanonical"?"url":"text"} aria-invalid={key==="seoCanonical" && invalid}/>}
          {key==="seoTitle" || key==="seoDescription" ? <small>{text.length} characters · suggested {key==="seoTitle"?60:160}</small>:null}
        </label>;
      })}
      {invalid && <p role="alert">Use a complete HTTPS address without credentials, spaces or fragments.</p>}
      {canonical && <p role="status">A different canonical URL removes this address from the sitemap. Clear this field to use the page URL.</p>}
      <label>Find a sharing image <input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search filenames"/></label>
      <select aria-label="Sharing image" value={String(values.seoImage || "")} onChange={e=>set("seoImage",Number(e.target.value)||null)}>
        <option value="">Automatic image</option>
        {values.seoImage && !media.some(m=>m.id===values.seoImage) ? <option value={String(values.seoImage)}>Selected image #{values.seoImage}</option>:null}
        {media.map(m=><option key={m.id} value={m.id}>{m.filename}</option>)}
      </select>
      {error && <span role="alert">Media could not be loaded. The current image is preserved.</span>}
      {Object.entries(checks).map(([key,label])=><label key={key}><input type="checkbox" checked={!!values[key]} onChange={e=>set(key,e.target.checked)}/> {label}</label>)}
      {values.seoNoindex && <p role="status">This page will leave the sitemap and ask search engines to exclude it. It remains publicly accessible.</p>}
      <div style={{display:"flex",gap:12,justifyContent:"end"}}>
        <button type="button" onClick={close}>Cancel</button>
        <button style={{padding:10,color:"white",background:"#154877",borderRadius:5}} disabled={invalid} type="submit">Apply changes</button>
      </div>
    </form>
  </dialog>;
}
