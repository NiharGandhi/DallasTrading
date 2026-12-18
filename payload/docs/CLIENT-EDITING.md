# Dallas Trading website editing guide

Sign in to [Payload](https://cms.dallastrading.net/admin). Open the record you want to change. Keep its existing slug so saved links continue to work.

| What you want to change | Where to edit |
|---|---|
| Page layout and visible sections | Page Editor, then **Publish** |
| Page search and sharing details | **Pages** in Payload, or **SEO and sharing** in Page Editor |
| Product name, description, photos or specifications | **Products** |
| Product group name, description or photo | **Product Categories** |
| Headline, summary, date, article text and photos | **News Articles** |
| Image descriptions | **Media** → select the image → **Image alternative text** |
| Shared website defaults | **Site Settings** → **Website SEO defaults** |

## Publish an article

1. Open **News Articles**. Use **Title** for the headline and **Summary / Tagline** for the listing card.
2. Write the story in **Full Article Content**. Use paragraph text for the introduction, Heading 2 for sections and Heading 3 for subsections. The website supplies the main heading.
3. Choose a cover image and gallery photos. In Media, describe what each meaningful image shows. Check other uses before changing a shared description.
4. Save and check the article and the News listing on the public site. If the editor displays an error, leave the original text intact and report the article URL.

## Review search and sharing details

Open **SEO and social sharing** on the record. Blank fields use automatic values. To undo an override, clear that field or remove its selected sharing image and save. In Page Editor, select **Apply changes** and then **Publish**. Avoid editing the same page in both places at once.

The preview is approximate. The visible headline and search title can differ. Changing a sharing title does not change the headline. The site-wide title template must include `{title}`. Use `{company}` to include the company name.

Keep the canonical URL blank unless another HTTPS address should represent duplicate content. A different canonical address excludes this URL from the sitemap. Leave the three advanced checkboxes unchecked for ordinary public pages. Excluding a page from search does not make it private.

## Check your change

Reopen the record to confirm it saved. Allow a few minutes for metadata and the [sitemap](https://www.dallastrading.net/sitemap.xml) to refresh. Open the public URL in a private window and check the title, text, images and links. Search and social platforms refresh their own copies separately.
