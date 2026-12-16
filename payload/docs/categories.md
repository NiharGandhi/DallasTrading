# Editing product categories

Open **Products → Product Categories**. Choose the category by name or thumbnail, or click **Create New**.

![Example category form with photo, position selector and live preview](./category-editor.png)

1. Enter the category name and a short description. The card preview changes as you type.
2. Upload a photo or click **Choose from Media Library** under the preview and search by filename or description. Use a clear product photo with space around it.
3. Choose **First category** or the category that should appear immediately before this one.
4. Click **Save**. Use **View saved category** to check the public page. The link stays the same when you rename a category.

The product gallery shows public products first. Select **Show archived products** to include hidden entries. Click a product to edit it in a new tab. When adding a product, choose this category on the product form. Move all linked products before deleting their category.

## Homepage cards

In the visual editor, open **Products Preview** and expand a named card. Choose a category by name. The card follows its saved photo, title and description by default. Use **Browse Media Library** to override the homepage photo or **Customize this homepage card** to edit the text too. Clear the checkbox to follow the category again. Use Up and Down to reposition the homepage cards independently of the Products page. The selected category still determines the link. Save the homepage after changing its layout or selections.

## Deployment

No database changes are required. Build and restart Payload first, then build and publish the frontend. Existing category links remain unchanged. Refresh any open CMS tabs after deployment.
