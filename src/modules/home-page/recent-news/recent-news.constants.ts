import { INewsArticle } from "../../../utils/models/news.model";

export interface IRecentNewsProps {
  heading1?: string; heading2?: string; subtitle?: string; backgroundColor?: string; limit?: number;
  newsData: INewsArticle[];
}

export interface IRecentNewsStates {
  currentNewsIndex: number;
  currentImageIndex: number;
  imageIndices: { [key: string]: number };
}
