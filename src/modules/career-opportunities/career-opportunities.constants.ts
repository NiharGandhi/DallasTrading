import { IPageData } from "../../services/strapiService";

export interface ICareerOpportunitiesProps {
  page: IPageData | null;
  fetchAsyncPage: (args: { slug: string; preview?: boolean }) => void;
}
export interface ICareerOpportunitiesStates {}
