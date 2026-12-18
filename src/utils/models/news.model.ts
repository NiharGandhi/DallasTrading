export interface INewsArticle {
  id: string;
  title: string;
  tagline: string;
  date: string;
  content: string | { root?: object };
  mainImageAlt?: string;
  imageAlts?: string[];
  images: string[];
  mainImage: string;
}
