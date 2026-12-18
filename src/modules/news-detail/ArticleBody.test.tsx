import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import ArticleBody from "./ArticleBody";

test("legacy news retains paragraphs and escapes text", () => {
  const html = renderToStaticMarkup(<ArticleBody content={"One\n\nTwo <script>"}/>);
  expect(html.match(/<p /g)).toHaveLength(2);
  expect(html).toContain("Two &lt;script&gt;");
});
test("Lexical news supports formatted text and rejects active links", () => {
  const content = {root:{children:[{type:"paragraph",children:[
    {type:"text",text:"Bold",format:1},
    {type:"link",fields:{url:"javascript:alert(1)"},children:[{type:"text",text:"Safe"}]},
  ]}]}};
  expect(renderToStaticMarkup(<ArticleBody content={content}/>)).toBe("<p><strong>Bold</strong>Safe</p>");
});
