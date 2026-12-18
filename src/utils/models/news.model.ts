export interface INewsArticle {
  id: string;
  title: string;
  tagline: string;
  date: string;
  content: string | { root?: object };
  images: string[];
  mainImage: string;
}
